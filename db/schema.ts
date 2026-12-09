import {sqliteTable,text} from 'drizzle-orm/sqlite-core';
export const credentials=sqliteTable('credentials',{ownerId:text('owner_id').primaryKey(),ciphertext:text('ciphertext').notNull(),updatedAt:text('updated_at').notNull()});
