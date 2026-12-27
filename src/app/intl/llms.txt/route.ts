// llms.txt of azpo.com (the middleware serves it there as /llms.txt): the same summary, links on their own domains.
export { GET } from "../../llms.txt/route";

export const revalidate = 600;
