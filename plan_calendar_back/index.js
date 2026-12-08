require("dotenv/config");
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const app = express();
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
}));
app.use(express.json());

// 今日から1週間分の日付と予定の取得処理
app.get("/plans", async (req, res) => {
  try {
    const wdays = ["(日)", "(月)", "(火)", "(水)", "(木)", "(金)", "(土)"];
    // 今日の日付(時刻は0時0分)
    const now = new Date();
    const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const lastDay = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + 6));
    const plans = await prisma.plan.findMany({
      where: { date: { gte: today, lte: lastDay } },
    });

    const weekDays = [];
    for (let x = 0; x < 7; x++) {
      const day = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + x));
      // この日の予定だけを取り出す
      const dayPlans = plans
        .filter((plan) => plan.date.getTime() === day.getTime())
        .map((plan) => plan.plan);
      weekDays.push({
        month: day.getUTCMonth() + 1,
        date: day.getUTCDate(),
        plans: dayPlans,
      });
    }
    res.json(weekDays);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "予定の取得に失敗しました" });
  }
});

// 予定の保存処理
app.post("/plans", async (req, res) => {
  console.log("リクエストボディ", req.body);
  try {
    const savedPlan = await prisma.plan.create({
      data: {
        date: new Date(req.body.date),
        plan: req.body.plan,
      },
    });
    res.json(savedPlan);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "予定の保存に失敗しました" });
  }
});

app.listen(3000, () => {
  console.log("listening on localhost 3000");
});
