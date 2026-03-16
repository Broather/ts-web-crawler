import { getHTML } from "./crawl.js"
async function main() {
    const commandLineArgs = process.argv.slice(2)
    if (commandLineArgs.length > 1) {
        process.exit(1)
    } else if (commandLineArgs.length < 1) {
        process.exit(1)
    } else {
        const baseURL = commandLineArgs[0]
        console.log(await getHTML(baseURL))
        process.exit(0)
    }
}
main()