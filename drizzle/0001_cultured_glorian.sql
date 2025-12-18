CREATE TABLE `message_recipients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`message_id` int NOT NULL,
	`representative_id` int NOT NULL,
	`status` enum('pending','sent','failed','bounced') NOT NULL DEFAULT 'pending',
	`error_message` text,
	`sent_at` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `message_recipients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`district_id` int NOT NULL,
	`subject` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`message_type` enum('email','sms') NOT NULL,
	`status` enum('draft','sent','failed','pending') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `representatives` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320),
	`phone` varchar(20),
	`mobile_phone` varchar(20),
	`type` varchar(100) NOT NULL,
	`district_id` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `representatives_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `school_districts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`district_number` int NOT NULL,
	`district_name` varchar(255) NOT NULL,
	`board_member_id` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `school_districts_id` PRIMARY KEY(`id`),
	CONSTRAINT `school_districts_district_number_unique` UNIQUE(`district_number`)
);
