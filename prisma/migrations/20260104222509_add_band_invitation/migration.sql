-- CreateTable
CREATE TABLE "BandInvitation" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "bandId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BandInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BandInvitation_token_key" ON "BandInvitation"("token");

-- AddForeignKey
ALTER TABLE "BandInvitation" ADD CONSTRAINT "BandInvitation_bandId_fkey" FOREIGN KEY ("bandId") REFERENCES "Band"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
