import { URL } from 'node:url'
import { JSDOM } from 'jsdom';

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

export async function getHTML(url: string) {
    const response = await fetch(url, { headers: { "User-Agent": "BootCrawler/1.0" } });
    if (!response.ok) {
        console.error("ERROR: response status: ", response.status);
        return
    }
    const contentType = response.headers.get("content-type");

    if (!contentType || !contentType.includes("text/html")) {
        console.error("ERROR: response content type:", response.headers.get("content-type"))
        return
    }
    try {
        const html_response = await response.text()
        const dom = new JSDOM(html_response)
        const doc = dom.window.document

        return doc.querySelector("body")?.outerHTML
    } catch (err) {
        console.error("ERROR: failed to parse HTML: ", err);
    }
}