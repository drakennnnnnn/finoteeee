import { Request, Response, NextFunction } from "express";
import { storage } from "../storage";

export interface AuthRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    dbUserId: string;
  };
}

// Decode JWT without verification for development
function decodeJWT(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error("Invalid token format");
    const decoded = JSON.parse(Buffer.from(parts[1], 'base64').toString());
    return decoded;
  } catch (error) {
    throw new Error("Failed to decode token");
  }
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    // In development, allow both authenticated and demo users
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // Use seeded demo user for development
      let demoUser = await storage.getUserByFirebaseUid("seed-demo-user");
      if (!demoUser) {
        // Fallback to creating a new demo user if seed user doesn't exist
        demoUser = await storage.createUser({
          email: "demo@finote.app",
          firebaseUid: "demo-user",
          displayName: "Demo User",
          photoUrl: null,
        });
      }
      req.user = {
        uid: demoUser.firebaseUid,
        email: demoUser.email,
        dbUserId: demoUser.id,
      };
      return next();
    }

    const token = authHeader.split("Bearer ")[1];
    let decodedToken: any;
    
    try {
      // Try to decode the JWT token
      decodedToken = decodeJWT(token);
    } catch (error) {
      // Fall back to seeded demo user if token is invalid
      let demoUser = await storage.getUserByFirebaseUid("seed-demo-user");
      if (!demoUser) {
        // Fallback to creating a new demo user if seed user doesn't exist
        demoUser = await storage.createUser({
          email: "demo@finote.app",
          firebaseUid: "demo-user",
          displayName: "Demo User",
          photoUrl: null,
        });
      }
      req.user = {
        uid: demoUser.firebaseUid,
        email: demoUser.email,
        dbUserId: demoUser.id,
      };
      return next();
    }

    // Get or create user in database
    const uid = decodedToken.sub || decodedToken.uid || "unknown";
    const email = decodedToken.email || "unknown@finote.app";
    
    let dbUser = await storage.getUserByFirebaseUid(uid);
    if (!dbUser) {
      dbUser = await storage.createUser({
        email,
        firebaseUid: uid,
        displayName: decodedToken.name || null,
        photoUrl: decodedToken.picture || null,
      });
    }

    req.user = {
      uid,
      email,
      dbUserId: dbUser.id,
    };

    next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ error: "Unauthorized - Invalid token" });
  }
}
