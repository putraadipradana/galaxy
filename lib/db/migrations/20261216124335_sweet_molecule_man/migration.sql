CREATE TABLE "payment_attempt" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid(),
	"order_id" text NOT NULL,
	"payment_link_id" text,
	"provider_order_id" varchar(255) NOT NULL UNIQUE,
	"provider_transaction_id" varchar(255) UNIQUE,
	"amount" numeric(18,0) NOT NULL,
	"status" varchar(32) DEFAULT 'initiating' NOT NULL,
	"snap_token" text,
	"redirect_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payment_link" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid(),
	"order_id" text NOT NULL,
	"token_hash" varchar(64) NOT NULL UNIQUE,
	"amount" numeric(18,0) NOT NULL,
	"created_by_user_id" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"revoked_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "payment_attempt_order_id_idx" ON "payment_attempt" ("order_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_attempt_active_order_idx" ON "payment_attempt" ("order_id") WHERE "status" in ('initiating', 'pending');--> statement-breakpoint
CREATE INDEX "payment_link_order_id_idx" ON "payment_link" ("order_id");--> statement-breakpoint
ALTER TABLE "payment_attempt" ADD CONSTRAINT "payment_attempt_order_id_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payment_attempt" ADD CONSTRAINT "payment_attempt_payment_link_id_payment_link_id_fkey" FOREIGN KEY ("payment_link_id") REFERENCES "payment_link"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "payment_link" ADD CONSTRAINT "payment_link_order_id_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payment_link" ADD CONSTRAINT "payment_link_created_by_user_id_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "user"("id") ON DELETE RESTRICT;