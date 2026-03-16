import { expect, test } from 'vitest'
import type { ExtractedPageData } from './crawl.js'
import { noramlizeURL, getHeadingFromHTML, getURLsFromHTML, getImagesFromHTML, getFirstParagraphFromHTML, extractPageData } from './crawl.js'

test('normalize 1 or 4 URL permuations', () => {
    expect(noramlizeURL("https://www.boot.dev/blog/path/")).toBe("www.boot.dev/blog/path")
})
test('normalize 2 or 4 URL permuations', () => {
    expect(noramlizeURL("https://www.boot.dev/blog/path")).toBe("www.boot.dev/blog/path")
})
test('normalize 3 or 4 URL permuations', () => {
    expect(noramlizeURL("http://www.boot.dev/blog/path/")).toBe("www.boot.dev/blog/path")
})
test('normalize 4 or 4 URL permuations', () => {
    expect(noramlizeURL("http://www.boot.dev/blog/path")).toBe("www.boot.dev/blog/path")
})
test('parse text content from h1 tag', () => {
    // TODO: block out HTML content to get some DRY happening
    expect(getHeadingFromHTML(`<html>
  <body>
    <h1>Welcome to Boot.dev</h1>
    <main>
      <p>Learn to code by building real projects.</p>
      <p>This is the second paragraph.</p>
    </main>
  </body>
</html>`)).toBe("Welcome to Boot.dev")
})
test('parse text content from h2 tag', () => {
    expect(getHeadingFromHTML(`<html>
  <body>
    <h2>Welcome to Boot.dev</h2>
    <main>
      <p>Learn to code by building real projects.</p>
      <p>This is the second paragraph.</p>
    </main>
  </body>
</html>`)).toBe("Welcome to Boot.dev")
})
test('there are no h1 or h2 tags', () => {
    expect(getHeadingFromHTML(`<html>
  <body>
    <main>
      <p>Learn to code by building real projects.</p>
      <p>This is the second paragraph.</p>
    </main>
  </body>
</html>`)).toBe("")
})
test('parse first paragraph', () => {
    expect(getFirstParagraphFromHTML(`<html>
  <body>
    <main>
      <p>Learn to code by building real projects.</p>
      <p>This is the second paragraph.</p>
    </main>
  </body>
</html>`)).toBe("Learn to code by building real projects.")
})
test('there are no paragraphs', () => {
    expect(getFirstParagraphFromHTML(`<html>
  <body>
    <main>
      <a href='jasondoesstuff.com'>link to my blog post!</a>
    </main>
  </body>
</html>`)).toBe("")
})
test('parse link\'s href', () => {
    const inputURL = "https://crawler-test.com";
    const inputHTML = `<html><body><a href="/path/one"><span>Boot.dev</span></a></body></html>`;

    expect(getURLsFromHTML(inputHTML, inputURL)).toEqual(["https://crawler-test.com/path/one"])
})
test('parse image\'s src', () => {
    const inputURL = "https://crawler-test.com";
    const inputHTML = `<html><body><img src="/dog.png" alt="a nice doggy"></body></html>`;

    expect(getImagesFromHTML(inputHTML, inputURL)).toEqual(["https://crawler-test.com/dog.png"])
})
test('extractPageData', () => {
    const inputURL = "https://crawler-test.com";
    const inputHTML = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `;

    expect(extractPageData(inputHTML, inputURL)).toEqual({
        url: "https://crawler-test.com",
        heading: "Test Title",
        firstParagraph: "This is the first paragraph.",
        outgoingLinks: ["https://crawler-test.com/link1"],
        imageURLs: ["https://crawler-test.com/image1.jpg"],
    })
})