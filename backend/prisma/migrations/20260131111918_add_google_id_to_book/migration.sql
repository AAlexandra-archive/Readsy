/*
  Warnings:

  - You are about to drop the column `coverUrl` on the `Book` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[googleId]` on the table `Book` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `googleId` to the `Book` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Book" DROP COLUMN "coverUrl",
ADD COLUMN     "googleId" TEXT NOT NULL,
ADD COLUMN     "thumbnail" TEXT,
ALTER COLUMN "publisher" DROP NOT NULL,
ALTER COLUMN "publishedYear" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Book_googleId_key" ON "Book"("googleId");
