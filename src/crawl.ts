import { URL } from 'node:url'
import { JSDOM } from 'jsdom';
import pLimit, { LimitFunction } from 'p-limit';
import { log } from 'node:console';

export function noramlizeURL(inputURL: string) {
    const myURL = new URL(inputURL)
    let normalURL = `${myURL.hostname}${myURL.pathname}`
    if (normalURL.slice(-1) === "/") {
        normalURL = normalURL.slice(0, -1)
    }
    return normalURL
}

export function getHeadingFromHTML(html: string) {
    const dom = new JSDOM(html)
    try {
        const doc = dom.window.document
        const h1or2 = doc.querySelector('h1') ?? doc.querySelector('h2')

        return (h1or2?.textContent ?? "").trim()
    } catch {
        return ""
    }
}
export function getFirstParagraphFromHTML(html: string) {
    const dom = new JSDOM(html)
    try {
        const doc = dom.window.document
        const p = doc.querySelector('p')

        return (p?.textContent ?? "").trim()
    } catch {
        return ""
    }
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
    const dom = new JSDOM(html)
    const urls: string[] = []
    try {
        const doc = dom.window.document
        doc.querySelectorAll('a').forEach((a) => {
            urls.push(baseURL + (a.getAttribute('href') ?? ""))
        })

    } catch {
        return []
    }
    return urls
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
    const dom = new JSDOM(html)
    const images: string[] = []
    try {
        const doc = dom.window.document
        doc.querySelectorAll('img').forEach((a) => {
            images.push(baseURL + (a.getAttribute('src') ?? ""))
        })

    } catch {
        return []
    }
    return images
}

export type ExtractedPageData = {
    url: string,
    heading: string,
    firstParagraph: string,
    outgoingLinks: string[],
    imageURLs: string[],
}
export function extractPageData(html: string, pageURL: string): ExtractedPageData {
    const result: ExtractedPageData = {
        url: pageURL,
        heading: getHeadingFromHTML(html),
        firstParagraph: getFirstParagraphFromHTML(html),
        outgoingLinks: getURLsFromHTML(html, pageURL),
        imageURLs: getImagesFromHTML(html, pageURL),

    }
    return result
}

export class ConcurentCrawler {
    baseURL: string
    pages: Record<string, number>
    limit: LimitFunction

    constructor(baseURL: string, maxConcurrency: number = 1) {
        this.baseURL = baseURL
        this.pages = {}
        this.limit = pLimit(maxConcurrency)
    }

    private addPageVisit(normalizedURL: string): boolean {
        // return true if first time page visit
        if (normalizedURL in this.pages) {
            this.pages[normalizedURL] += 1
            return false
        }
        this.pages[normalizedURL] = 1
        return true
    }

    private async getHTML(currentURL: string): Promise<string> {
        return await this.limit(async () => {
            let response
            try {
                response = await fetch(currentURL, { headers: { "User-Agent": "BootCrawler/1.0" } });
            } catch (err) {
                throw new Error(`Got Network error: ${(err as Error).message}`);
            }

            if (!response.ok) {
                throw new Error(`ERROR: response not ok: ${response.status} ${response.statusText}`);
            }

            const contentType = response.headers.get("content-type");
            if (!contentType || !contentType.includes("text/html")) {
                throw new Error(`ERROR: got non-HTML response: ${contentType}`)
            }
            return response.text();
        });
    }

    private async crawlPage(currentURL: string): Promise<void> {
        const baseURLObj = new URL(this.baseURL)
        const currentURLObj = new URL(currentURL)

        const firstTimeVisit = this.addPageVisit(noramlizeURL(currentURL))
        const sameDomain = baseURLObj.hostname == currentURLObj.hostname
        if (!firstTimeVisit || !sameDomain) {
            return
        }

        console.log(`crawling ${currentURL}...`)
        let html = ''
        try {
            html = await this.getHTML(currentURL)
        } catch (error) {
            console.log((error as Error).message);
        }

        const nextURLs = getURLsFromHTML(html, this.baseURL)
        const crawlPromises = nextURLs.map(nextURL => this.crawlPage(nextURL))

        await Promise.all(crawlPromises)
    }
    async crawl() {
        await this.crawlPage(this.baseURL)
        return this.pages
    }
}
export async function crawlSiteAsync(baseURL: string, maxConcurrency: number = 5) {
    const crawler = new ConcurentCrawler(baseURL, maxConcurrency);
    return crawler.crawl()
}