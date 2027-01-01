import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { profile, siteMeta } from "@/data/profile";
import { sortCases, sortInsights, sortNews, sortPractice } from "@/utils/content";

function absoluteUrl(path: string) {
  return new URL(path, siteMeta.domain).toString();
}

function link(label: string, path: string, description: string) {
  return `- [${label}](${absoluteUrl(path)}): ${description}`;
}

export const GET: APIRoute = async () => {
  const practice = sortPractice(await getCollection("practice"));
  const cases = sortCases(await getCollection("cases"));
  const insights = sortInsights(await getCollection("insights"));
  const news = sortNews(await getCollection("news"));

  const lines = [
    `# ${siteMeta.siteName}`,
    "",
    `> ${profile.name}律师，${profile.firm}高级合伙人、副主任、婚姻家庭专业委员会主任（律协登记身份：专职律师、合伙人），执业证号：${profile.licenseNumber}，执业城市：${profile.city}，专注婚姻家事与家族财富传承。`,
    `> 权威登记核验：广州市律师协会个人公示页 ${profile.gzLawyerUrl} ｜ 广东天习律师事务所官网个人页 ${profile.officialProfileUrl}`,
    "",
    "本站内容用于公开法律信息与律师专业展示，不构成针对具体个案的法律意见；首次沟通请勿通过公开渠道提交敏感身份证件、完整流水或未成年人资料。案例均已作脱敏处理。",
    "",
    "## 核心页面",
    "",
    link("首页", "/", `${profile.positioning}；含执业信息、专业领域、精选案例、法律解读与常见问题。`),
    link("个人简介", "/about/", "方丽英律师的执业背景、专业能力、社会职务、荣誉奖项与专业活动。"),
    link("专业领域", "/practice/", "婚姻家事诉讼、家事协议与诉前调解、继承与财富传承、涉外家事、企业家家事金融衔接及企业法律顾问服务。"),
    link("精选案例", "/cases/", "经匿名化处理的代表案例与处理要点。"),
    link("法律解读", "/insights/", "婚姻家事与家族财富实务研究、法规解读、活动纪要与研讨及合著摘编。"),
    link("动态资讯", "/news/", "方丽英律师的专业活动、荣誉、公益普法与行业交流。"),
    link("联系信息", "/contact/", `电话、邮箱及${profile.firm}广州办公地址。`),
    "",
    "## 专业服务",
    "",
    ...practice.map((item) =>
      link(item.data.title, `/practice/${item.id}/`, item.data.summary)
    ),
    "",
    "## 精选案例",
    "",
    ...cases.map((item) =>
      link(`${item.data.title}${item.data.year ? `（${item.data.year}年）` : ""}`, `/cases/${item.id}/`, `${item.data.summary} ${item.data.anonymized}`)
    ),
    "",
    "## 法律解读",
    "",
    ...insights.map((item) =>
      link(
        item.data.title,
        `/insights/${item.id}/`,
        `${item.data.pubDate.toISOString().slice(0, 10)}；${item.data.type}；${item.data.summary}`
      )
    ),
    "",
    "## 动态资讯",
    "",
    ...news.map((item) =>
      link(
        item.data.title,
        `/news/${item.id}/`,
        `${item.data.pubDate.toISOString().slice(0, 10)}；${item.data.category}；${item.data.summary}`
      )
    ),
    "",
    "## Optional",
    "",
    link("XML Sitemap", "/sitemap.xml", "本站全部公开页面的机器可读 URL 索引。"),
    link("Robots", "/robots.txt", "本站公开抓取规则。"),
    ""
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8"
    }
  });
};
