/**
 * WebMCP declarative form annotations (Chrome origin trial): `toolname` and
 * `tooldescription` on a <form> register it as a tool AI agents can fill;
 * inputs are described by their <label> or `toolparamdescription`.
 * https://developer.chrome.com/docs/ai/webmcp/declarative-api
 */
import 'react'

declare module 'react' {
  interface FormHTMLAttributes<T> extends HTMLAttributes<T> {
    toolname?: string
    tooldescription?: string
    toolautosubmit?: boolean | ''
  }
  interface InputHTMLAttributes<T> extends HTMLAttributes<T> {
    toolparamdescription?: string
  }
  interface SelectHTMLAttributes<T> extends HTMLAttributes<T> {
    toolparamdescription?: string
  }
}
