import { Router } from "express";
import { APIError } from "better-auth/api";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../auth.js";
import { requirePermission } from "../middleware/requirePermission.js";
import { validateBody } from "../middleware/validate.js";
import { employeeStatusSchema, setRoleSchema } from "../schema/userSchemas.js";
import console, { error } from "node:console";
import {getUsersCollection} from "../db.js";
import type { EmployeeStatus   } from "../schema/userSchemas.js";
import  {  combinedUserRefSchema  } from "../schema/userSchemas.js";
import { ObjectId } from "mongodb";


export const usersRouter = Router();
 
usersRouter.patch(
  "/:id/role",
  requirePermission("user", "set-role"),
  validateBody(setRoleSchema),
  async (req, res, next) => {
    // Nobody changes their own role. If the only Technical Manager demoted
    // themselves, no one would be left who is allowed to fix it.
    if (req.params.id === req.user.userId) {
      return res
        .status(400)
        .json({ error: "You cannot change your own role" });
    }
    try {
      const result = await auth.api.setRole({ //The plugin changes the role. Passing the request's headers lets better-auth see the caller's cookie, so it double-checks the caller for itself.
        body: { userId: req.params.id as string, role: req.body.role },
        // Passing the headers lets better-auth see WHO is asking.
        headers: fromNodeHeaders(req.headers),
      });
      res.json(result);
    } catch (err) {
      console.log(err)
      // better-auth explains itself, e.g. 404 "User not found".
      // Pass that on.
      if (err instanceof APIError) {//better-auth's own errors carry a status and a message. We pass them straight on, so a missing user is 404, not a mysterious 500.
        
        return res.status(err.statusCode).json({ error: err.message });
      }
      next(err);
    }
  },
);


usersRouter.get("/", async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const skip = Number(req.query.skip) || 0;

    const users = await getUsersCollection()
      .find({}, { projection: { name: 1, role: 1, employeeStatus: 1  , createdAt: 1} })
      .skip(skip)
      .limit(limit)
      .toArray();

    res.json(
      users.map((u) => ({
        userId: String(u._id),
        fullName: u.name,
        role: u.role,
        employeeStatus: u.employeeStatus ?? undefined,
        createdAt: u.createdAt ?? undefined,
      })),
    );
  } catch (err) {
    next(err);
  }
});

/* usersRouter.get("/", async (req, res, next) => {
  requirePermission("user", "list")
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const skip = Number(req.query.skip) || 0;

   
  const users = await getUsersCollection()
  .find({})
  .skip(skip)
  .limit(limit)
  .toArray();
    
    res.json(
  users.map((u) => ({
    userId: String(u._id),
    fullName: u.name,
    role: u.role,
  })),
) */


 /*  } catch (err) {
    if (err instanceof APIError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    next(err);
  }
});
 */


usersRouter.patch("/:id/employee-status", requirePermission("user", "update"), async (req, res, next) => { 
    try{


       const id = req.params.id as string;
      const testUsers = getUsersCollection();
      const sample = await testUsers.findOne({});
      console.log({
        urlId: id,
        body: req.body,
        sampleId: sample?._id,
        sampleIdType: sample?._id?.constructor?.name,
        asObjectId: ObjectId.isValid(id)
          ? await testUsers.countDocuments({ _id: new ObjectId(id) })
          : "invalid",
        asString: await testUsers.countDocuments({ _id: id as any }),
      });



      let objectId: ObjectId;
      objectId = new ObjectId(req.params.id as string);

     const parsed = employeeStatusSchema.safeParse(req.body.employeeStatus);
      const users =  getUsersCollection();
      const result = await users.findOneAndUpdate(
        {_id: objectId}, 
        { $set: 
          { employeeStatus: parsed.data, 
            employmentEndedAt: parsed.data === "banned" ? new Date() : null,
          updatedBy: req.user, 
          updatedAt: new Date() } },
        {returnDocument: "after"},
      );
      if(!result)
      {
        return res.status(404).json({error: "User not found"});
      }
         res.json({
        userId: String(result._id),
        fullName: result.name,
        role: result.role,
        employeeStatus: result.employeeStatus,
        createdAt: result.createdAt,
        employmentEndedAt: result.employmentEndedAt
      });
    } 
    catch(error){
      next(error);
    }
  
  
}


 );