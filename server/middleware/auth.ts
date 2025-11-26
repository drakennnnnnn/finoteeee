import { Request, Response, NextFunction } from "express";
import { auth } from "../firebase-admin";
import { storage } from "../storage";

export interface AuthRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    dbUserId: string;
  };
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    // If Firebase is not initialized, skip auth for development
    if (!auth) {
      console.warn("Firebase not initialized - skipping auth (development mode)");
      // Create a demo user for development
      let demoUser = await storage.getUserByFirebaseUid("demo-user");
      if (!demoUser) {
        demoUser = await storage.createUser({
          email: "demo@finote.app",
          firebaseUid: "demo-user",
          displayName: "Demo User",
          photoUrl: null,
        });
      }
      req.user = {
        uid: "demo-user",
        email: "demo@finote.app",
        dbUserId: demoUser.id,
      };
      return next();
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized - No token provided" });
    }

    const token = authHeader.split("Bearer ")[1];
    const decodedToken = await auth.verifyIdToken(token);

    // Get or create user in database
    let dbUser = await storage.getUserByFirebaseUid(decodedToken.uid);
    if (!dbUser) {
      dbUser = await storage.createUser({
        email: decodedToken.email!,
        firebaseUid: decodedToken.uid,
        displayName: decodedToken.name || null,
        photoUrl: decodedToken.picture || null,
      });
    }

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      dbUserId: dbUser.id,
    };

    next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ error: "Unauthorized - Invalid token" });
  }
}
