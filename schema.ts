import {sqliteTable,text,integer,primaryKey} from 'drizzle-orm/sqlite-core';
export const reviews=sqliteTable('reviews',{
 id:text('id').notNull(),rev:integer('rev').notNull(),label:text('label').notNull(),notes:text('notes').notNull(),updated:text('updated').notNull()
},t=>[primaryKey({columns:[t.id,t.rev]})]);
