CREATE TABLE "recording_reaction" (
	"recording_id" uuid NOT NULL,
	"emoji" text NOT NULL,
	"user_id" uuid NOT NULL,
	"reacted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recording_reaction_recording_id_emoji_user_id_pk" PRIMARY KEY("recording_id","emoji","user_id")
);
--> statement-breakpoint
ALTER TABLE "recording_reaction" ADD CONSTRAINT "recording_reaction_recording_id_recording_artifact_id_fk" FOREIGN KEY ("recording_id") REFERENCES "public"."recording"("artifact_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recording_reaction" ADD CONSTRAINT "recording_reaction_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "recording_reaction_recording_idx" ON "recording_reaction" USING btree ("recording_id");
