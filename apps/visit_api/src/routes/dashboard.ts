import { Router } from "express";
import { prisma } from "../libs/prisma.js";
import { getJakartaDay } from "../libs/face.js";
import { detailUserScope, type AuthContext } from "../libs/scope.js";
import { ok } from "../libs/http.js";
import type { IDashboardData } from "@visitapp/shared-types";

const dashboardRouter: Router = Router();

const detailUserSelect = {
  id: true,
  position: true,
  User: { select: { id: true, fullname: true, email: true, phone: true } },
  Branch: {
    select: {
      id: true,
      name: true,
      Regional: { select: { id: true, name: true } },
    },
  },
} as const;

dashboardRouter.get("/", async (_req, res) => {
  const auth = res.locals.authContext as AuthContext;
  const day = getJakartaDay();
  const monthLabel = day.dateLabel.slice(0, 7);
  const monthStart = new Date(`${monthLabel}-01T00:00:00+07:00`);
  const monthEnd = new Date(monthStart);
  monthEnd.setMonth(monthEnd.getMonth() + 1);
  const scope = detailUserScope(auth);
  const today = { gte: day.start, lt: day.end };
  const thisMonth = { gte: monthStart, lt: monthEnd };

  const [
    attendance,
    visits,
    todayPending,
    todayDone,
    monthTotal,
    attendanceDays,
  ] = await Promise.all([
    prisma.attendance.findFirst({
      where: { detailUserId: auth.detailUserId, date: today },
      include: {
        Details: { orderBy: { time: "asc" } },
        DetailUser: { select: detailUserSelect },
      },
    }),
    prisma.visit.findMany({
      where: { DetailUser: scope, date: today },
      include: { DetailUser: { select: detailUserSelect } },
      orderBy: { created_at: "desc" },
      take: 6,
    }),
    prisma.visit.count({
      where: { DetailUser: scope, date: today, status: "pending" },
    }),
    prisma.visit.count({
      where: { DetailUser: scope, date: today, status: "selesai" },
    }),
    prisma.visit.count({ where: { DetailUser: scope, date: thisMonth } }),
    prisma.attendance.count({ where: { DetailUser: scope, date: thisMonth } }),
  ]);

  const hasIn = attendance?.Details.some((item) => item.type === "in") ?? false;
  const hasLeave =
    attendance?.Details.some((item) => item.type === "leave") ?? false;

  const data: IDashboardData = {
    attendance: attendance as unknown as IDashboardData["attendance"],
    visits: visits as unknown as IDashboardData["visits"],
    has_face: auth.hasFace,
    need_register_face: !auth.hasFace,
    need_in: auth.hasFace && !hasIn,
    need_leave: auth.hasFace && hasIn && !hasLeave,
    before_noon: day.beforeNoon,
    now: day.nowLabel,
    stats: {
      today_pending: todayPending,
      today_done: todayDone,
      month_total: monthTotal,
      attendance_days: attendanceDays,
    },
  };

  return ok(res, data);
});

export default dashboardRouter;
