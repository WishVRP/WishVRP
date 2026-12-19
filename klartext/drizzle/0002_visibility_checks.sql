CREATE TABLE "visibility_checks" (
	"id" serial PRIMARY KEY NOT NULL,
	"run_id" text NOT NULL,
	"prompt" text NOT NULL,
	"model" text NOT NULL,
	"mentioned" boolean NOT NULL,
	"cited" boolean NOT NULL,
	"position" integer,
	"competitors" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sources" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"excerpt" text DEFAULT '' NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "visibility_checks_created_idx" ON "visibility_checks" USING btree ("created_at");--> statement-breakpoint
-- RLS wie bei allen Tabellen (siehe 0001)
ALTER TABLE "visibility_checks" ENABLE ROW LEVEL SECURITY;
