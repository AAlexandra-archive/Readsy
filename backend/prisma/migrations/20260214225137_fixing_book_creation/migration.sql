-- DropForeignKey
ALTER TABLE "Book" DROP CONSTRAINT "Book_addedBy_fkey";

-- DropForeignKey
ALTER TABLE "ReadListItem" DROP CONSTRAINT "ReadListItem_bookId_fkey";

-- AlterTable
ALTER TABLE "Book" ALTER COLUMN "addedBy" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Book" ADD CONSTRAINT "Book_addedBy_fkey" FOREIGN KEY ("addedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReadListItem" ADD CONSTRAINT "ReadListItem_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
