import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("programmes", (t) => {
    t.increments("id").primary();
    t.text("code").unique().notNullable();
    t.text("name").notNullable();
  });

  await knex.schema.alterTable("schools", (t) => {
    t.integer("programme_id").references("id").inTable("programmes").onDelete("SET NULL");
  });

  await knex.schema.createTable("stem_school_details", (t) => {
    t.increments("id").primary();
    t.integer("school_id").notNullable().unique().references("id").inTable("schools").onDelete("CASCADE");
    t.boolean("mou_signed").defaultTo(false);
    t.text("collaboration_year");
    t.text("mou_signed_year");
    t.boolean("rapport_status").defaultTo(false);
    t.boolean("started_sessions").defaultTo(false);
    t.text("trainer_name");
    t.boolean("trainer_login_created").defaultTo(false);
    t.boolean("adoption_created").defaultTo(false);
    t.text("trainer_dashboard");
    t.text("source_sheet");
  });

  await knex.raw("CREATE INDEX idx_schools_programme ON schools(programme_id)");
  await knex.raw("CREATE INDEX idx_stem_details_school ON stem_school_details(school_id)");
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("stem_school_details");
  await knex.schema.alterTable("schools", (t) => {
    t.dropColumn("programme_id");
  });
  await knex.schema.dropTableIfExists("programmes");
}
