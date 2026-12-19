CREATE TABLE "followups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"analysis_id" uuid NOT NULL,
	"question_encrypted" text NOT NULL,
	"answer_encrypted" text,
	"status" text DEFAULT 'locked' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone,
	"last_error" text,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "followup_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "gift_encrypted" text;--> statement-breakpoint
ALTER TABLE "followups" ADD CONSTRAINT "followups_analysis_id_analyses_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analyses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "followups_analysis_idx" ON "followups" USING btree ("analysis_id");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_followup_id_followups_id_fk" FOREIGN KEY ("followup_id") REFERENCES "public"."followups"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- RLS wie bei allen Tabellen (siehe 0001)
ALTER TABLE "followups" ENABLE ROW LEVEL SECURITY;
