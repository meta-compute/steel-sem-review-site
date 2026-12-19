CREATE TABLE `reviews` (
	`id` text NOT NULL,
	`rev` integer NOT NULL,
	`label` text NOT NULL,
	`notes` text NOT NULL,
	`updated` text NOT NULL,
	PRIMARY KEY(`id`, `rev`)
);
