import {sqliteTable,text,integer,primaryKey} from 'drizzle-orm/sqlite-core';
export const questions=sqliteTable('questions',{id:text('id').primaryKey(),body:text('body').notNull(),topic:text('topic').notNull(),created:integer('created').notNull(),author:text('author').notNull()})
export const votes=sqliteTable('votes',{qid:text('qid').notNull(),voter:text('voter').notNull()},t=>[primaryKey({columns:[t.qid,t.voter]})])
