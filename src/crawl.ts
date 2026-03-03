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