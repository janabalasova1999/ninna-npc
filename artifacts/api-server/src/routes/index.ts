import { Router, type IRouter } from "express";
import healthRouter from "./health";
import npcRouter from "./npc";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(npcRouter);
router.use(chatRouter);

export default router;
