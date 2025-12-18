CREATE TABLE `legislative_districts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`district_number` varchar(10) NOT NULL,
	`district_name` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `legislative_districts_id` PRIMARY KEY(`id`),
	CONSTRAINT `legislative_districts_district_number_unique` UNIQUE(`district_number`)
);
--> statement-breakpoint
CREATE TABLE `municipalities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`municipality_type` enum('city','town') NOT NULL DEFAULT 'city',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `municipalities_id` PRIMARY KEY(`id`),
	CONSTRAINT `municipalities_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `schools` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`school_type` enum('elementary','middle','high','academy','charter','specialty') NOT NULL,
	`address` text,
	`city` varchar(100),
	`zip_code` varchar(10),
	`legislative_district_id` int,
	`municipality_id` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `schools_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `representatives` MODIFY COLUMN `type` enum('school_board','county_council','state_senator','state_delegate','mayor','city_council') NOT NULL;--> statement-breakpoint
ALTER TABLE `messages` ADD `school_id` int NOT NULL;--> statement-breakpoint
ALTER TABLE `representatives` ADD `legislative_district_id` int;--> statement-breakpoint
ALTER TABLE `representatives` ADD `municipality_id` int;--> statement-breakpoint
ALTER TABLE `messages` DROP COLUMN `district_id`;--> statement-breakpoint
ALTER TABLE `representatives` DROP COLUMN `district_id`;