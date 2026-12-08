-- CreateTable
CREATE TABLE "Plan" (
    "id" SERIAL NOT NULL,
    "date" DATE NOT NULL,
    "plan" TEXT NOT NULL,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);
