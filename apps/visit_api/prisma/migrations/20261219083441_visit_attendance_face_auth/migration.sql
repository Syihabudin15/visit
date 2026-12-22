/*
  Warnings:

  - You are about to drop the `daily_activities` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `data_visits` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `debiturs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `detail_activities` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `detail_data_visits` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `daily_activities` DROP FOREIGN KEY `daily_activities_detailUserId_fkey`;

-- DropForeignKey
ALTER TABLE `data_visits` DROP FOREIGN KEY `data_visits_detailUserId_fkey`;

-- DropForeignKey
ALTER TABLE `debiturs` DROP FOREIGN KEY `debiturs_nextPayOfficeId_fkey`;

-- DropForeignKey
ALTER TABLE `debiturs` DROP FOREIGN KEY `debiturs_prevPayOfficeId_fkey`;

-- DropForeignKey
ALTER TABLE `detail_activities` DROP FOREIGN KEY `detail_activities_dailyActivityId_fkey`;

-- DropForeignKey
ALTER TABLE `detail_data_visits` DROP FOREIGN KEY `detail_data_visits_dataVisitId_fkey`;

-- AlterTable
ALTER TABLE `roles` ADD COLUMN `auth_face` BOOLEAN NOT NULL DEFAULT false;

-- DropTable
DROP TABLE `daily_activities`;

-- DropTable
DROP TABLE `data_visits`;

-- DropTable
DROP TABLE `debiturs`;

-- DropTable
DROP TABLE `detail_activities`;

-- DropTable
DROP TABLE `detail_data_visits`;

-- CreateTable
CREATE TABLE `attendances` (
    `id` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `detailUserId` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `attendances_date_idx`(`date`),
    INDEX `attendances_detailUserId_date_idx`(`detailUserId`, `date`),
    UNIQUE INDEX `attendances_detailUserId_date_key`(`detailUserId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attendance_details` (
    `id` VARCHAR(191) NOT NULL,
    `type` ENUM('in', 'leave') NOT NULL,
    `time` DATETIME(3) NOT NULL,
    `geo` VARCHAR(191) NULL,
    `address_name` TEXT NULL,
    `desc` TEXT NULL,
    `file` VARCHAR(191) NULL,
    `files` JSON NOT NULL,
    `attendanceId` VARCHAR(191) NOT NULL,

    INDEX `attendance_details_attendanceId_type_idx`(`attendanceId`, `type`),
    INDEX `attendance_details_time_idx`(`time`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `visits` (
    `id` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `desc` TEXT NULL,
    `status` ENUM('pending', 'proses', 'selesai', 'batal') NOT NULL DEFAULT 'pending',
    `province` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `district` VARCHAR(191) NULL,
    `ward` VARCHAR(191) NULL,
    `address_name` TEXT NULL,
    `geo` VARCHAR(191) NULL,
    `file` VARCHAR(191) NULL,
    `files` JSON NOT NULL,
    `detailUserId` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `visits_date_idx`(`date`),
    INDEX `visits_detailUserId_date_idx`(`detailUserId`, `date`),
    INDEX `visits_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `attendances` ADD CONSTRAINT `attendances_detailUserId_fkey` FOREIGN KEY (`detailUserId`) REFERENCES `detail_users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendance_details` ADD CONSTRAINT `attendance_details_attendanceId_fkey` FOREIGN KEY (`attendanceId`) REFERENCES `attendances`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `visits` ADD CONSTRAINT `visits_detailUserId_fkey` FOREIGN KEY (`detailUserId`) REFERENCES `detail_users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
