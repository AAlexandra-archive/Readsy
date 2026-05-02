/*
  Warnings:

  - You are about to drop the column `publishedDate` on the `Book` table. All the data in the column will be lost.
  - Added the required column `addedBy` to the `Book` table without a default value. This is not possible if the table is not empty.
  - Added the required column `publishedYear` to the `Book` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Book" DROP COLUMN "publishedDate",
ADD COLUMN     "addedBy" TEXT NOT NULL,
ADD COLUMN     "publishedYear" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "imgUrl" TEXT;

-- AddForeignKey
ALTER TABLE "Book" ADD CONSTRAINT "Book_addedBy_fkey" FOREIGN KEY ("addedBy") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
