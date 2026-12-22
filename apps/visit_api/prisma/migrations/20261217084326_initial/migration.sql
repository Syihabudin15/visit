-- CreateTable
CREATE TABLE `payoffices` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `desc` VARCHAR(191) NULL,
    `icon` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `pic` VARCHAR(191) NULL,
    `files` JSON NOT NULL,
    `status` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `payoffices_code_key`(`code`),
    INDEX `payoffices_status_code_name_idx`(`status`, `code`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `partners` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `desc` VARCHAR(191) NULL,
    `icon` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `pic` VARCHAR(191) NULL,
    `files` JSON NOT NULL,
    `origin` VARCHAR(191) NULL,
    `apikey` VARCHAR(191) NULL,
    `absence` BOOLEAN NOT NULL DEFAULT false,
    `status` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `partners_status_code_name_idx`(`status`, `code`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PartnerAbsence` (
    `id` VARCHAR(191) NOT NULL,
    `shift_start` DOUBLE NOT NULL DEFAULT 0,
    `shift_end` DOUBLE NOT NULL DEFAULT 0,
    `tolerance` INTEGER NOT NULL DEFAULT 0,
    `partnerId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `PartnerAbsence_partnerId_key`(`partnerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `regionals` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `status` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `partnerId` VARCHAR(191) NULL,

    INDEX `regionals_status_name_idx`(`status`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `branchs` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `status` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `regionalId` VARCHAR(191) NOT NULL,
    `partnerId` VARCHAR(191) NULL,

    INDEX `branchs_status_regionalId_name_idx`(`status`, `regionalId`, `name`),
    INDEX `branchs_status_name_idx`(`status`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `id` VARCHAR(191) NOT NULL,
    `data` ENUM('all', 'partner', 'payoffice', 'regional', 'branch', 'user') NOT NULL DEFAULT 'user',
    `name` VARCHAR(191) NOT NULL,
    `desc` VARCHAR(191) NULL,
    `status` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `partnerId` VARCHAR(191) NULL,

    INDEX `roles_status_data_name_idx`(`status`, `data`, `name`),
    INDEX `roles_status_name_idx`(`status`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_permissions` (
    `id` VARCHAR(191) NOT NULL,
    `path` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `access` ENUM('read', 'write', 'update', 'delete', 'detail', 'export', 'import') NOT NULL,
    `roleId` VARCHAR(191) NOT NULL,

    INDEX `role_permissions_roleId_path_model_idx`(`roleId`, `path`, `model`),
    INDEX `role_permissions_roleId_model_path_idx`(`roleId`, `model`, `path`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `debiturs` (
    `nopen` VARCHAR(191) NOT NULL,
    `salary` INTEGER NOT NULL,
    `fullname` VARCHAR(191) NOT NULL,
    `nik` VARCHAR(191) NULL,
    `birthdate` DATETIME(3) NOT NULL,
    `birthplace` VARCHAR(191) NULL,
    `religion` VARCHAR(191) NULL,
    `address` VARCHAR(191) NOT NULL,
    `ward` VARCHAR(191) NULL,
    `district` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `province` VARCHAR(191) NULL,
    `pos_code` VARCHAR(191) NULL,
    `npwp` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `education` VARCHAR(191) NULL,
    `gender` VARCHAR(191) NULL,
    `skep_no` VARCHAR(191) NULL,
    `skep_name` VARCHAR(191) NULL,
    `skep_date` DATETIME(3) NULL,
    `skep_tmt` DATETIME(3) NULL,
    `skep_rank` VARCHAR(191) NULL,
    `skep_publisher` VARCHAR(191) NULL,
    `skep_group` VARCHAR(191) NULL,
    `soul_code` INTEGER NULL,
    `job_year` INTEGER NULL,
    `kc_payoffice` VARCHAR(191) NULL,
    `plafond` INTEGER NOT NULL DEFAULT 0,
    `start_date` DATETIME(3) NULL,
    `end_date` DATETIME(3) NULL,
    `mother_name` VARCHAR(191) NULL,
    `account_name` VARCHAR(191) NULL,
    `account_number` VARCHAR(191) NULL,
    `prevPayOfficeId` VARCHAR(191) NULL,
    `nextPayOfficeId` VARCHAR(191) NULL,

    UNIQUE INDEX `debiturs_nopen_key`(`nopen`),
    INDEX `debiturs_skep_group_idx`(`skep_group`),
    INDEX `debiturs_prevPayOfficeId_idx`(`prevPayOfficeId`),
    INDEX `debiturs_nextPayOfficeId_idx`(`nextPayOfficeId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `fullname` VARCHAR(191) NOT NULL,
    `status` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `users_email_key`(`email`),
    UNIQUE INDEX `users_phone_key`(`phone`),
    INDEX `users_status_email_phone_fullname_idx`(`status`, `email`, `phone`, `fullname`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `detail_users` (
    `id` VARCHAR(191) NOT NULL,
    `salary` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `nik` VARCHAR(191) NULL,
    `position` VARCHAR(191) NULL,
    `image` VARCHAR(191) NULL,
    `vector` JSON NOT NULL,
    `roleId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `partnerId` VARCHAR(191) NULL,
    `branchId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `detail_users_userId_key`(`userId`),
    INDEX `detail_users_userId_roleId_branchId_partnerId_idx`(`userId`, `roleId`, `branchId`, `partnerId`),
    INDEX `detail_users_userId_roleId_partnerId_branchId_idx`(`userId`, `roleId`, `partnerId`, `branchId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `data_visits` (
    `id` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `province` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `district` VARCHAR(191) NULL,
    `ward` VARCHAR(191) NULL,
    `detailUserId` VARCHAR(191) NOT NULL,

    INDEX `data_visits_date_idx`(`date`),
    INDEX `data_visits_detailUserId_date_idx`(`detailUserId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `detail_data_visits` (
    `id` VARCHAR(191) NOT NULL,
    `desc` VARCHAR(191) NULL,
    `status` ENUM('pending', 'proses', 'inreview', 'active', 'delete', 'paid') NOT NULL DEFAULT 'pending',
    `date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `reset_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `dataVisitId` VARCHAR(191) NOT NULL,

    INDEX `detail_data_visits_date_idx`(`date`),
    INDEX `detail_data_visits_dataVisitId_idx`(`dataVisitId`),
    INDEX `detail_data_visits_status_idx`(`status`),
    INDEX `detail_data_visits_reset_date_idx`(`reset_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_activities` (
    `id` VARCHAR(191) NOT NULL,
    `type` ENUM('in', 'visit', 'leave') NOT NULL,
    `time` DATETIME(3) NOT NULL,
    `detailUserId` VARCHAR(191) NOT NULL,

    INDEX `daily_activities_detailUserId_idx`(`detailUserId`),
    INDEX `daily_activities_time_idx`(`time`),
    INDEX `daily_activities_type_idx`(`type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `detail_activities` (
    `id` VARCHAR(191) NOT NULL,
    `type` ENUM('in', 'visit', 'leave') NOT NULL,
    `time` DATETIME(3) NOT NULL,
    `geo_in` VARCHAR(191) NOT NULL,
    `geo_out` VARCHAR(191) NOT NULL,
    `address_name` TEXT NULL,
    `desc` TEXT NULL,
    `file` VARCHAR(191) NULL,
    `files` JSON NOT NULL,
    `dailyActivityId` VARCHAR(191) NOT NULL,

    INDEX `detail_activities_dailyActivityId_type_idx`(`dailyActivityId`, `type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PartnerAbsence` ADD CONSTRAINT `PartnerAbsence_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `partners`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `regionals` ADD CONSTRAINT `regionals_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `partners`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `branchs` ADD CONSTRAINT `branchs_regionalId_fkey` FOREIGN KEY (`regionalId`) REFERENCES `regionals`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `branchs` ADD CONSTRAINT `branchs_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `partners`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `roles` ADD CONSTRAINT `roles_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `partners`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `debiturs` ADD CONSTRAINT `debiturs_prevPayOfficeId_fkey` FOREIGN KEY (`prevPayOfficeId`) REFERENCES `payoffices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `debiturs` ADD CONSTRAINT `debiturs_nextPayOfficeId_fkey` FOREIGN KEY (`nextPayOfficeId`) REFERENCES `payoffices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detail_users` ADD CONSTRAINT `detail_users_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detail_users` ADD CONSTRAINT `detail_users_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detail_users` ADD CONSTRAINT `detail_users_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `partners`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detail_users` ADD CONSTRAINT `detail_users_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branchs`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `data_visits` ADD CONSTRAINT `data_visits_detailUserId_fkey` FOREIGN KEY (`detailUserId`) REFERENCES `detail_users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detail_data_visits` ADD CONSTRAINT `detail_data_visits_dataVisitId_fkey` FOREIGN KEY (`dataVisitId`) REFERENCES `data_visits`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_activities` ADD CONSTRAINT `daily_activities_detailUserId_fkey` FOREIGN KEY (`detailUserId`) REFERENCES `detail_users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detail_activities` ADD CONSTRAINT `detail_activities_dailyActivityId_fkey` FOREIGN KEY (`dailyActivityId`) REFERENCES `daily_activities`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
