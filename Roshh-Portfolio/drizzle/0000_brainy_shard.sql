CREATE TABLE `wall_pins` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`message` text NOT NULL,
	`color` text NOT NULL,
	`paper` text NOT NULL,
	`drawing` text NOT NULL,
	`created_at` integer NOT NULL,
	`actor` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `wall_pins_created_idx` ON `wall_pins` (`created_at`);--> statement-breakpoint
CREATE INDEX `wall_pins_actor_created_idx` ON `wall_pins` (`actor`,`created_at`);