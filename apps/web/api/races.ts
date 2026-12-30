/// <reference types="node" />
import { handler, hosted } from "../race/service.js";
export default handler(hosted(process.env));
