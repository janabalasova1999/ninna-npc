import { Router, type IRouter } from "express";
import healthRouter from "./health";
import npcRouter from "./npc";
import chatRouter from "./chat";
import proactiveRouter from "./proactive";

const router: IRouter = Router();

router.use(healthRouter);
router.use(npcRouter);
router.use(chatRouter);
router.use(proactiveRouter);

export default router;
