-- CreateTable
CREATE TABLE `AdminUser` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(100) NOT NULL,
    `role` ENUM('ADMIN', 'EDITOR', 'VIEWER') NOT NULL DEFAULT 'EDITOR',
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AdminUser_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Session` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Session_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SiteSettings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `companyName` VARCHAR(200) NOT NULL,
    `tagline` VARCHAR(250) NOT NULL,
    `logoUrl` VARCHAR(1000) NOT NULL DEFAULT '',
    `colorPrimary` VARCHAR(20) NOT NULL DEFAULT '#0B3C6B',
    `colorSecondary` VARCHAR(20) NOT NULL DEFAULT '#2F5D8A',
    `colorAccent` VARCHAR(20) NOT NULL DEFAULT '#E8631C',
    `colorDark` VARCHAR(20) NOT NULL DEFAULT '#1A1F26',
    `colorBackground` VARCHAR(20) NOT NULL DEFAULT '#F7F9FB',
    `heroTitle` VARCHAR(200) NOT NULL,
    `heroSubtitle` VARCHAR(500) NOT NULL,
    `heroImage` VARCHAR(1000) NOT NULL DEFAULT '',
    `heroVideoUrl` VARCHAR(1000) NOT NULL DEFAULT '',
    `heroCta1Label` VARCHAR(50) NOT NULL,
    `heroCta1Href` VARCHAR(1000) NOT NULL,
    `heroCta2Label` VARCHAR(50) NOT NULL,
    `heroCta2Href` VARCHAR(1000) NOT NULL,
    `phone` VARCHAR(50) NOT NULL,
    `landline` VARCHAR(50) NOT NULL DEFAULT '',
    `whatsapp` VARCHAR(30) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `address` VARCHAR(500) NOT NULL,
    `mapEmbedUrl` VARCHAR(1000) NOT NULL DEFAULT '',
    `linkedinUrl` VARCHAR(1000) NOT NULL DEFAULT '',
    `facebookUrl` VARCHAR(1000) NOT NULL DEFAULT '',
    `youtubeUrl` VARCHAR(1000) NOT NULL DEFAULT '',
    `instagramUrl` VARCHAR(1000) NOT NULL DEFAULT '',
    `showStats` BOOLEAN NOT NULL DEFAULT true,
    `showIndustries` BOOLEAN NOT NULL DEFAULT true,
    `showCatalog` BOOLEAN NOT NULL DEFAULT true,
    `showWhy` BOOLEAN NOT NULL DEFAULT true,
    `showProjects` BOOLEAN NOT NULL DEFAULT true,
    `showClients` BOOLEAN NOT NULL DEFAULT true,
    `showTestimonials` BOOLEAN NOT NULL DEFAULT true,
    `showQuoteForm` BOOLEAN NOT NULL DEFAULT true,
    `aboutOverview` TEXT NOT NULL,
    `mission` TEXT NOT NULL,
    `vision` TEXT NOT NULL,
    `companyValues` TEXT NOT NULL,
    `directorMessage` TEXT NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Stat` (
    `id` VARCHAR(191) NOT NULL,
    `label` VARCHAR(100) NOT NULL,
    `value` INTEGER NOT NULL,
    `suffix` VARCHAR(20) NOT NULL DEFAULT '',
    `order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Category` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `description` VARCHAR(500) NOT NULL DEFAULT '',
    `order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `Category_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Product` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `categoryId` VARCHAR(191) NOT NULL,
    `summary` VARCHAR(500) NOT NULL,
    `description` MEDIUMTEXT NOT NULL,
    `badge` VARCHAR(50) NOT NULL DEFAULT '',
    `tempRange` VARCHAR(100) NOT NULL DEFAULT '',
    `thickness` VARCHAR(100) NOT NULL DEFAULT '',
    `insulationCore` VARCHAR(100) NOT NULL DEFAULT '',
    `operation` VARCHAR(100) NOT NULL DEFAULT '',
    `finish` VARCHAR(200) NOT NULL DEFAULT '',
    `featured` BOOLEAN NOT NULL DEFAULT false,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `order` INTEGER NOT NULL DEFAULT 0,
    `seoTitle` VARCHAR(100) NOT NULL DEFAULT '',
    `seoDescription` VARCHAR(200) NOT NULL DEFAULT '',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Product_slug_key`(`slug`),
    INDEX `Product_categoryId_idx`(`categoryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProductSpec` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `label` VARCHAR(100) NOT NULL,
    `value` VARCHAR(300) NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,

    INDEX `ProductSpec_productId_idx`(`productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProductImage` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `url` VARCHAR(1000) NOT NULL,
    `alt` VARCHAR(300) NOT NULL DEFAULT '',
    `order` INTEGER NOT NULL DEFAULT 0,

    INDEX `ProductImage_productId_idx`(`productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProductFile` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `type` ENUM('DATASHEET', 'BROCHURE', 'CAD') NOT NULL,
    `label` VARCHAR(150) NOT NULL DEFAULT '',
    `url` VARCHAR(1000) NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,

    INDEX `ProductFile_productId_idx`(`productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Industry` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `summary` VARCHAR(500) NOT NULL,
    `description` TEXT NOT NULL,
    `image` VARCHAR(1000) NOT NULL DEFAULT '',
    `order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `Industry_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Service` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `summary` VARCHAR(500) NOT NULL,
    `description` TEXT NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `Service_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Lead` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `company` VARCHAR(200) NOT NULL DEFAULT '',
    `phone` VARCHAR(30) NOT NULL,
    `email` VARCHAR(191) NOT NULL DEFAULT '',
    `city` VARCHAR(150) NOT NULL,
    `message` TEXT NOT NULL DEFAULT (''),
    `industryId` VARCHAR(191) NULL,
    `productId` VARCHAR(191) NULL,
    `categoryName` VARCHAR(150) NOT NULL DEFAULT '',
    `productType` VARCHAR(200) NOT NULL DEFAULT '',
    `widthMm` INTEGER NULL,
    `heightMm` INTEGER NULL,
    `temperature` VARCHAR(100) NOT NULL DEFAULT '',
    `status` ENUM('NEW', 'CONTACTED', 'QUOTED', 'CLOSED') NOT NULL DEFAULT 'NEW',
    `notes` TEXT NOT NULL DEFAULT (''),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Lead_status_idx`(`status`),
    INDEX `Lead_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Testimonial` (
    `id` VARCHAR(191) NOT NULL,
    `author` VARCHAR(150) NOT NULL,
    `designation` VARCHAR(150) NOT NULL DEFAULT '',
    `company` VARCHAR(200) NOT NULL DEFAULT '',
    `quote` TEXT NOT NULL,
    `rating` INTEGER NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Project` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `industryId` VARCHAR(191) NULL,
    `client` VARCHAR(150) NOT NULL DEFAULT '',
    `location` VARCHAR(150) NOT NULL DEFAULT '',
    `year` VARCHAR(20) NOT NULL DEFAULT '',
    `summary` VARCHAR(500) NOT NULL,
    `problem` TEXT NOT NULL DEFAULT (''),
    `solution` TEXT NOT NULL DEFAULT (''),
    `outcome` TEXT NOT NULL DEFAULT (''),
    `image` VARCHAR(1000) NOT NULL DEFAULT '',
    `isCaseStudy` BOOLEAN NOT NULL DEFAULT false,
    `illustrative` BOOLEAN NOT NULL DEFAULT false,
    `featured` BOOLEAN NOT NULL DEFAULT false,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `order` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `Project_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GalleryItem` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `type` ENUM('IMAGE', 'VIDEO') NOT NULL DEFAULT 'IMAGE',
    `url` VARCHAR(1000) NOT NULL,
    `thumbnail` VARCHAR(1000) NOT NULL DEFAULT '',
    `projectId` VARCHAR(191) NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ClientLogo` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `logoUrl` VARCHAR(1000) NOT NULL,
    `website` VARCHAR(1000) NOT NULL DEFAULT '',
    `order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Download` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `description` VARCHAR(500) NOT NULL DEFAULT '',
    `kind` ENUM('CATALOGUE', 'CERTIFICATE', 'TECHNICAL') NOT NULL DEFAULT 'TECHNICAL',
    `fileUrl` VARCHAR(1000) NOT NULL DEFAULT '',
    `isMaster` BOOLEAN NOT NULL DEFAULT false,
    `order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BlogCategory` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `BlogCategory_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BlogPost` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `excerpt` VARCHAR(500) NOT NULL,
    `content` MEDIUMTEXT NOT NULL,
    `thumbnail` VARCHAR(1000) NOT NULL DEFAULT '',
    `categoryId` VARCHAR(191) NULL,
    `status` ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
    `publishedAt` DATETIME(3) NULL,
    `seoTitle` VARCHAR(100) NOT NULL DEFAULT '',
    `seoDescription` VARCHAR(200) NOT NULL DEFAULT '',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `BlogPost_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_IndustryToProduct` (
    `A` VARCHAR(191) NOT NULL,
    `B` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `_IndustryToProduct_AB_unique`(`A`, `B`),
    INDEX `_IndustryToProduct_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Session` ADD CONSTRAINT `Session_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `AdminUser`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Product` ADD CONSTRAINT `Product_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `Category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductSpec` ADD CONSTRAINT `ProductSpec_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductImage` ADD CONSTRAINT `ProductImage_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductFile` ADD CONSTRAINT `ProductFile_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Lead` ADD CONSTRAINT `Lead_industryId_fkey` FOREIGN KEY (`industryId`) REFERENCES `Industry`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Lead` ADD CONSTRAINT `Lead_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Project` ADD CONSTRAINT `Project_industryId_fkey` FOREIGN KEY (`industryId`) REFERENCES `Industry`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GalleryItem` ADD CONSTRAINT `GalleryItem_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BlogPost` ADD CONSTRAINT `BlogPost_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `BlogCategory`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_IndustryToProduct` ADD CONSTRAINT `_IndustryToProduct_A_fkey` FOREIGN KEY (`A`) REFERENCES `Industry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_IndustryToProduct` ADD CONSTRAINT `_IndustryToProduct_B_fkey` FOREIGN KEY (`B`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
