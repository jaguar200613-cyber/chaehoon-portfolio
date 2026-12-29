CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`body` text NOT NULL,
	`topic` text NOT NULL,
	`created` integer NOT NULL,
	`author` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `votes` (
	`qid` text NOT NULL,
	`voter` text NOT NULL,
	PRIMARY KEY(`qid`, `voter`)
);
