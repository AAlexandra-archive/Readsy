/*
  Warnings:

  - You are about to drop the column `bookQuoted` on the `Post` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Post" DROP CONSTRAINT "Post_bookQuoted_fkey";

-- AlterTable
ALTER TABLE "Post" DROP COLUMN "bookQuoted",
ADD COLUMN     "bookId" TEXT;

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE CASCADE ON UPDATE CASCADE;
