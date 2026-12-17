# RYZE Digital JavaScript Utilities

![Run tests workflow status](https://github.com/ryze-digital/js-utilities/actions/workflows/run-tests.yml/badge.svg)
![Run linter(s) workflow status](https://github.com/ryze-digital/js-utilities/actions/workflows/run-lint.yml/badge.svg)

## Install

```sh
npm i @ryze-digital/js-utilities --save
```

## Usage

```js
import * as utils from '@ryze-digital/js-utilities';
```

## Example

```js
this.breakpointProvider = new utils.BreakpointProvider();

window.matchMedia(`(min-width: ${this.breakpointProvider.breakpoints.large})`).addListener(() => {
    // Code gets executed when the viewport is at least "large"
});

if (window.matchMedia(`(max-width: ${this.breakpointProvider.breakpoints.medium})`).matches) {
    // Condition evaluates to true, if the viewport is at most "medium"
}
```