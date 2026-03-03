import { expect, test } from 'vitest'
import { noramlizeURL, getHeadingFromHTML } from './crawl.js'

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