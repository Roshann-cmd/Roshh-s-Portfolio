import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
export const wallPins = sqliteTable('wall_pins', {
 id:text('id').primaryKey(), name:text('name').notNull(), message:text('message').notNull(),
 color:text('color').notNull(), paper:text('paper').notNull(), drawing:text('drawing').notNull(),
 createdAt:integer('created_at').notNull(), actor:text('actor').notNull()
}, table=>[index('wall_pins_created_idx').on(table.createdAt),index('wall_pins_actor_created_idx').on(table.actor,table.createdAt)]);
