import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // academic_years
  await knex.schema.createTable("academic_years", (t) => {
    t.increments("id").primary();
    t.text("label").unique().notNullable();
    t.boolean("is_current").defaultTo(false);
    t.integer("sort_order");
  });

  // zones
  await knex.schema.createTable("zones", (t) => {
    t.increments("id").primary();
    t.text("name").unique().notNullable();
  });

  // executives
  await knex.schema.createTable("executives", (t) => {
    t.increments("id").primary();
    t.text("name").unique().notNullable();
  });

  // executive_zones (composite PK)
  await knex.schema.createTable("executive_zones", (t) => {
    t.integer("executive_id")
      .notNullable()
      .references("id")
      .inTable("executives")
      .onDelete("CASCADE");
    t.integer("zone_id")
      .notNullable()
      .references("id")
      .inTable("zones")
      .onDelete("CASCADE");
    t.primary(["executive_id", "zone_id"]);
  });

  // schools
  await knex.schema.createTable("schools", (t) => {
    t.increments("id").primary();
    t.text("name").notNullable();
    t.text("city").nullable();
    t.text("state").nullable();
    t.text("board").nullable();
    t.text("school_code").nullable();
    t.integer("zone_id").references("id").inTable("zones").onDelete("SET NULL");
    t.integer("executive_id")
      .references("id")
      .inTable("executives")
      .onDelete("SET NULL");
    t.unique(["name", "board"]);
  });

  // enrollments
  await knex.schema.createTable("enrollments", (t) => {
    t.increments("id").primary();
    t.integer("school_id")
      .notNullable()
      .references("id")
      .inTable("schools")
      .onDelete("CASCADE");
    t.integer("academic_year_id")
      .notNullable()
      .references("id")
      .inTable("academic_years")
      .onDelete("CASCADE");
    t.integer("student_count").defaultTo(0);
    t.unique(["school_id", "academic_year_id"]);
  });

  // quiz_results
  await knex.schema.createTable("quiz_results", (t) => {
    t.increments("id").primary();
    t.integer("academic_year_id")
      .notNullable()
      .references("id")
      .inTable("academic_years")
      .onDelete("CASCADE");
    t.integer("level").notNullable();
    t.text("mode").notNullable();
    t.integer("grade").notNullable();
    t.decimal("avg_score", 4, 2).notNullable();
    t.integer("max_score").defaultTo(30);
    t.integer("schools_participating").nullable();
    t.integer("student_count").nullable();
    t.unique(["academic_year_id", "level", "mode", "grade"]);
  });

  // Add check constraints
  await knex.raw(`
    ALTER TABLE quiz_results
    ADD CONSTRAINT quiz_results_level_check CHECK (level IN (1, 2))
  `);
  await knex.raw(`
    ALTER TABLE quiz_results
    ADD CONSTRAINT quiz_results_mode_check CHECK (mode IN ('Offline', 'Online'))
  `);

  // quiz_participation
  await knex.schema.createTable("quiz_participation", (t) => {
    t.increments("id").primary();
    t.integer("academic_year_id")
      .notNullable()
      .references("id")
      .inTable("academic_years")
      .onDelete("CASCADE");
    t.integer("school_id")
      .notNullable()
      .references("id")
      .inTable("schools")
      .onDelete("CASCADE");
    t.unique(["academic_year_id", "school_id"]);
  });

  // documentation_items
  await knex.schema.createTable("documentation_items", (t) => {
    t.increments("id").primary();
    t.integer("academic_year_id")
      .notNullable()
      .references("id")
      .inTable("academic_years")
      .onDelete("CASCADE");
    t.text("category").notNullable();
    t.text("sub_category").nullable();
    t.text("document_name").notNullable();
    t.text("level").nullable();
    t.text("owner").nullable();
    t.boolean("is_available").defaultTo(false);
    t.text("link").nullable();
    t.date("last_updated").nullable();
    t.date("date_added").nullable();
  });

  // ylp_teams
  await knex.schema.createTable("ylp_teams", (t) => {
    t.increments("id").primary();
    t.text("name").unique().notNullable();
  });

  // team_recordings
  await knex.schema.createTable("team_recordings", (t) => {
    t.increments("id").primary();
    t.integer("team_id")
      .notNullable()
      .references("id")
      .inTable("ylp_teams")
      .onDelete("CASCADE");
    t.integer("academic_year_id")
      .notNullable()
      .references("id")
      .inTable("academic_years")
      .onDelete("CASCADE");
    t.text("recording_url").nullable();
    t.unique(["team_id", "academic_year_id"]);
  });

  // Indexes
  await knex.schema.alterTable("enrollments", (t) => {
    t.index("academic_year_id");
  });
  await knex.schema.alterTable("quiz_results", (t) => {
    t.index("academic_year_id");
  });
  await knex.schema.alterTable("documentation_items", (t) => {
    t.index("academic_year_id");
  });
  await knex.schema.alterTable("schools", (t) => {
    t.index("zone_id");
    t.index("executive_id");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("team_recordings");
  await knex.schema.dropTableIfExists("ylp_teams");
  await knex.schema.dropTableIfExists("documentation_items");
  await knex.schema.dropTableIfExists("quiz_participation");
  await knex.schema.dropTableIfExists("quiz_results");
  await knex.schema.dropTableIfExists("enrollments");
  await knex.schema.dropTableIfExists("schools");
  await knex.schema.dropTableIfExists("executive_zones");
  await knex.schema.dropTableIfExists("executives");
  await knex.schema.dropTableIfExists("zones");
  await knex.schema.dropTableIfExists("academic_years");
}
