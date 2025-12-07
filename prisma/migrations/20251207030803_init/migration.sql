-- CreateTable
CREATE TABLE "OrgClient" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrgClient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignReport" (
    "id" UUID NOT NULL,
    "org_client_id" UUID NOT NULL,
    "report_date" TIMESTAMP(3) NOT NULL,
    "account_id" TEXT NOT NULL,
    "client_spend" DECIMAL(18,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TopupRecord" (
    "id" UUID NOT NULL,
    "org_client_id" UUID NOT NULL,
    "topup_date" TIMESTAMP(3) NOT NULL,
    "jenis" TEXT NOT NULL,
    "client_topup" DECIMAL(18,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TopupRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" UUID NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrgClient_code_key" ON "OrgClient"("code");

-- CreateIndex
CREATE UNIQUE INDEX "CampaignReport_org_client_id_report_date_account_id_key" ON "CampaignReport"("org_client_id", "report_date", "account_id");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_username_key" ON "Admin"("username");

-- AddForeignKey
ALTER TABLE "CampaignReport" ADD CONSTRAINT "CampaignReport_org_client_id_fkey" FOREIGN KEY ("org_client_id") REFERENCES "OrgClient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopupRecord" ADD CONSTRAINT "TopupRecord_org_client_id_fkey" FOREIGN KEY ("org_client_id") REFERENCES "OrgClient"("id") ON DELETE CASCADE ON UPDATE CASCADE;
