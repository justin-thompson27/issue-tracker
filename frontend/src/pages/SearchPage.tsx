import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError, searchIssues } from '../api'
import { IssueCard } from '../components/IssueCard'
import { priorityOrAny, sortOrNewest, statusOrAny } from '../searchParams'
import type { Issue, Priority, Status } from '../types'
import type { CombinedExtendedUser } from '../../../src/schema/userSchemas'
 
export const PAGE_SIZE = 5
 
type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; issues: Issue[] }
 
type SearchBoxProps = {
  q: string
  onSearch: (q: string) => void
}
 
// The box holds what the person is typing. The page gives this component a key
// made from q, so when the address changes (Search, Back, a pasted link) React
// starts a fresh box that begins with the right words.
function SearchBox({ q, onSearch }: SearchBoxProps) {
  const [draftQ, setDraftQ] = useState(q)
 
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSearch(draftQ.trim())
  }
 
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end text-fuchsia-500">
      <label className="flex flex-col gap-1 text-sm ">
        Search words
        <Input className="border-black" value={draftQ} onChange={(e) => setDraftQ(e.target.value)} />
      </label>
      <Button type="submit" className="border-fuchsia-500 bg-black text-fuchsia-500 hover:bg-neutral-900 hover:text-purple-300 dark:bg-black dark:hover:bg-neutral-900">
        Search
      </Button>
    </form>
  )
}
 
type SearchResultsProps = {
  q: string
  status: Status | 'any'
  priority: Priority | 'any'
  sort: 'createdOn' | '-createdOn'
  page: number
  onPage: (page: number) => void
  onSelect?: (id: string) => void
  onUnauthorized?: () => void
  /* onAssign?: (id:string, user: string) => void  */
  /* users: CombinedExtendedUser[] */
}
 
// The page gives this component a key made from the whole address, so every new
// address starts a fresh one that begins as loading. The old one is thrown away,
// and its cleanup makes it ignore its late answer.
function SearchResults({ /*  users , */ q, status, priority, sort, page, onPage, onSelect, onUnauthorized /* , onAssign */ }: SearchResultsProps) {
  const [state, setState] = useState<LoadState>({ kind: 'loading' })
 
  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const issues = await searchIssues({
          q: q || undefined,
          status: status === 'any' ? undefined : status,
          priority: priority === 'any' ? undefined : priority,
          sort,
          page,
          limit: PAGE_SIZE,
        })
        if (!ignore) setState({ kind: 'loaded', issues })
      } catch (err) {
        if (ignore) return
        if (err instanceof ApiError && err.status === 401 && onUnauthorized) {
          onUnauthorized()
          return
        }
        setState({ kind: 'error', message: err instanceof ApiError ? err.message : 'Could not reach the server' })
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [q, status, priority, sort, page, onUnauthorized])
 
  return (
    <>
      {state.kind === 'loading' && (
        <div role="status" aria-label="Loading results" className="flex flex-col gap-3 ">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )}
      {state.kind === 'error' && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {state.message}
        </p>
      )}
      {state.kind === 'loaded' && state.issues.length === 0 && (
        <p className="text-sm text-muted-foreground italic">No issues match your search.</p>
      )}
      {state.kind === 'loaded' && state.issues.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2  ">
          {state.issues.map((issue) => (
            <li key={issue._id}>
              <IssueCard issue={issue} onSelect={onSelect} /* users={users} onAssign={onAssign} */ />
            </li>
          ))}
        </ul>
      )}
 
      <div className="flex items-center gap-3 text-fuchsia-500 italic">
        <Button className="hover:bg-accent border border-black" type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <span className="text-sm ">Page {page}</span>
        <Button
          className="hover:bg-accent border border-black"
          type="button"
          variant="outline"
          size="sm"
          disabled={state.kind !== 'loaded' || state.issues.length < PAGE_SIZE}
          onClick={() => onPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </>
  )
}
 
type SearchPageProps = {
  onSelect?: (id: string) => void
  onUnauthorized?: () => void
}
 
export function SearchPage({ onSelect, onUnauthorized }: SearchPageProps) {
  const [params, setParams] = useSearchParams()
 
  // The address is the single source of truth. Read everything from it.
  const q = params.get('q') ?? ''
  const status = statusOrAny(params.get('status'))
  const priority = priorityOrAny(params.get('priority'))
  const sort = sortOrNewest(params.get('sort'))
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1)
 
  // Change one thing in the address. Any change to the filters starts again at page 1.
  function change(changes: Record<string, string>, keepPage = false) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === '' || value === 'any') next.delete(key)
      else next.set(key, value)
    }
    if (!keepPage) next.delete('page')
    setParams(next)
  }
 
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-fuchsia-500">Search issues</h2>
      <SearchBox key={q} q={q} onSearch={(text) => change({ q: text })} />
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end text-fuchsia-500">
        <label className="flex flex-col gap-1 text-sm italic">
          Status
          <NativeSelect value={status} onChange={(e) => change({ status: e.target.value })}>
            <NativeSelectOption value="any">any</NativeSelectOption>
            <NativeSelectOption value="open">open</NativeSelectOption>
            <NativeSelectOption value="in-progress">in-progress</NativeSelectOption>
            <NativeSelectOption value="closed">closed</NativeSelectOption>
          </NativeSelect>
        </label>
        <label className="flex flex-col gap-1 text-sm italic">
          Priority
          <NativeSelect value={priority} onChange={(e) => change({ priority: e.target.value })}>
            <NativeSelectOption value="any">any</NativeSelectOption>
            <NativeSelectOption value="low">low</NativeSelectOption>
            <NativeSelectOption value="medium">medium</NativeSelectOption>
            <NativeSelectOption value="high">high</NativeSelectOption>
          </NativeSelect>
        </label>
        <label className="flex flex-col gap-1 text-sm italic">
          Sort
          <NativeSelect value={sort} onChange={(e) => change({ sort: e.target.value })}>
            <NativeSelectOption value="-createdOn">newest first</NativeSelectOption>
            <NativeSelectOption value="createdOn">oldest first</NativeSelectOption>
          </NativeSelect>
        </label>
      </div>
      <SearchResults
        key={`${q}|${status}|${priority}|${sort}|${page}`}
        q={q}
        status={status}
        priority={priority}
        sort={sort}
        page={page}
        onPage={(nextPage) => change({ page: String(nextPage) }, true)}
        onSelect={onSelect}
        onUnauthorized={onUnauthorized}
       /*  onAssign={}
        users={Users} */
      />
    </section>
  )
}
