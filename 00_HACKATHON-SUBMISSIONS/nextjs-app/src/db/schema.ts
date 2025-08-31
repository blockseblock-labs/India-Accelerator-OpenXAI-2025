import {  pgTable, serial, timestamp, varchar } from "drizzle-orm/pg-core";
import { db } from "./db"; 
import { eq } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).unique(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const creations = pgTable("creations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  imageUrl: varchar("image_url", { length: 4096 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

