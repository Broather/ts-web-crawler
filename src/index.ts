import { crawlSiteAsync } from "./crawl.js"
async function main() {
    const commandLineArgs = process.argv.slice(2)

    if (commandLineArgs.length > 1) {
        console.log("Usage: npm run start *website URL*")
        process.exit(1)
    } else if (commandLineArgs.length < 1) {
        console.log("Usage: npm run start *website URL*")
        process.exit(1)
    } else {
        const baseURL = commandLineArgs[0]
        const pages = await crawlSiteAsync(baseURL)
        for (const key in pages) {
            console.log(`\t${key}: ${pages[key]}`)
        }
        process.exit(0)
    }
}
main()