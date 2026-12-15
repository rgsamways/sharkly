CREATE TABLE "shark_journeys" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"species_id" text NOT NULL,
	"dataset_key" text NOT NULL,
	"tag_id" text NOT NULL,
	"label" text NOT NULL,
	"points" jsonb NOT NULL,
	CONSTRAINT "shark_journeys_has_points" CHECK (jsonb_array_length("shark_journeys"."points") >= 1)
);
--> statement-breakpoint
ALTER TABLE "shark_journeys" ADD CONSTRAINT "shark_journeys_species_id_species_id_fk" FOREIGN KEY ("species_id") REFERENCES "public"."species"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "shark_journeys_dataset_tag_key" ON "shark_journeys" USING btree ("dataset_key","tag_id");--> statement-breakpoint
CREATE INDEX "shark_journeys_species_idx" ON "shark_journeys" USING btree ("species_id");