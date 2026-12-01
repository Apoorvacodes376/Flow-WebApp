import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft, Pin,
  Bold, Italic, Underline, List, ListChecks, Heading2,
} from 'lucide-react'
import { supabase } from '../supabase'
import '../styles/note-editor.css'

const NOTE_COLORS = ['#2C0A0A', '#1A2C0A', '#0A1A2C', '#2C1A0A', '#2C0A1A']

function wordCount(html) {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return text ? text.split(' ').length : 0
}

export default function NoteEditor() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [note, setNote] = useState(null)
  const [title, setTitle] = useState('')
  const [color, setColor] = useState(NOTE_COLORS[0])
  const [pinned, setPinned] = useState(false)
  const [saveStatus, setSaveStatus] = useState('Saved')
  const [words, setWords] = useState(0)

  const editorRef = useRef(null)
  const saveTimer = useRef(null)
  const latestTitle = useRef('')
  const latestColor = useRef(NOTE_COLORS[0])

  // ── load note ──────────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('notes').select('*').eq('id', id).single()
      if (!data) return
      setNote(data)
      setTitle(data.title || '')
      setColor(data.color || NOTE_COLORS[0])
      setPinned(data.pinned || false)
      latestTitle.current = data.title || ''
      latestColor.current = data.color || NOTE_COLORS[0]
      if (editorRef.current) {
        editorRef.current.innerHTML = data.content || ''
        setWords(wordCount(data.content || ''))
      }
    }
    load()
  }, [id])

  // ── auto-save ──────────────────────────────────────────────────────────────
  const scheduleSave = useCallback(() => {
    setSaveStatus('Saving...')
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      const content = editorRef.current?.innerHTML || ''
      await supabase.from('notes').update({
        title: latestTitle.current,
        content,
        color: latestColor.current,
        updated_at: new Date().toISOString(),
      }).eq('id', id)
      setSaveStatus('Saved')
    }, 1500)
  }, [id])

  function handleTitleChange(e) {
    latestTitle.current = e.target.value
    setTitle(e.target.value)
    scheduleSave()
  }

  function handleEditorInput() {
    const html = editorRef.current?.innerHTML || ''
    setWords(wordCount(html))
    scheduleSave()
  }

  // ── pin toggle ─────────────────────────────────────────────────────────────
  async function togglePin() {
    const next = !pinned
    setPinned(next)
    await supabase.from('notes').update({ pinned: next }).eq('id', id)
  }

  // ── color change ───────────────────────────────────────────────────────────
  function changeColor(c) {
    setColor(c)
    latestColor.current = c
    scheduleSave()
  }

  // ── formatting ─────────────────────────────────────────────────────────────
  function fmt(cmd) {
    editorRef.current?.focus()
    document.execCommand(cmd, false, null)
    scheduleSave()
  }

  function insertHeading() {
    editorRef.current?.focus()
    const sel = window.getSelection()
    if (!sel.rangeCount) return
    const range = sel.getRangeAt(0)
    const text = range.toString() || 'Heading'
    const h2 = document.createElement('h2')
    h2.textContent = text
    range.deleteContents()
    range.insertNode(h2)
    scheduleSave()
  }

  function insertCheckbox() {
    editorRef.current?.focus()
    const id_ = `cb-${Date.now()}`
    const wrapper = document.createElement('div')
    wrapper.style.display = 'flex'
    wrapper.style.alignItems = 'center'
    wrapper.style.margin = '4px 0'
    const cb = document.createElement('input')
    cb.type = 'checkbox'
    cb.id = id_
    const label = document.createElement('label')
    label.htmlFor = id_
    label.textContent = 'Task item'
    label.style.fontFamily = 'Inter, sans-serif'
    label.style.fontSize = '15px'
    label.style.color = 'var(--text)'
    label.style.marginLeft = '8px'
    label.style.cursor = 'pointer'
    cb.addEventListener('change', () => {
      label.style.textDecoration = cb.checked ? 'line-through' : 'none'
      label.style.color = cb.checked ? 'var(--text-muted)' : 'var(--text)'
    })
    wrapper.appendChild(cb)
    wrapper.appendChild(label)
    const sel = window.getSelection()
    if (sel.rangeCount) {
      const range = sel.getRangeAt(0)
      range.collapse(false)
      range.insertNode(wrapper)
    } else {
      editorRef.current.appendChild(wrapper)
    }
    scheduleSave()
  }

  const toolbarBtns = [
    { Icon: Bold,       action: () => fmt('bold')                  },
    { Icon: Italic,     action: () => fmt('italic')                },
    { Icon: Underline,  action: () => fmt('underline')             },
    { Icon: List,       action: () => fmt('insertUnorderedList')   },
    { Icon: ListChecks, action: insertCheckbox                     },
    { Icon: Heading2,   action: insertHeading                      },
  ]

  const workspace = note?.workspace || 'study'

  return (
    <div className="content-note note-editor-shell" style={{
      display: 'flex', flexDirection: 'column',
      minHeight: '100vh', background: color,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '48px 0 12px',
        background: color,
      }}>
        <button
          onClick={() => navigate(`/${workspace}`)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, flexShrink: 0 }}
        >
          <ChevronLeft size={24} color="var(--text)" />
        </button>
        <input
          value={title}
          onChange={handleTitleChange}
          placeholder="Untitled note"
          style={{
            flex: 1, background: 'none', border: 'none', outline: 'none',
            fontFamily: "'Playfair Display', serif", fontSize: 20,
            color: 'var(--text)',
          }}
        />
        <button onClick={togglePin} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
          <Pin size={20} color={pinned ? 'var(--accent)' : 'var(--text-muted)'} />
        </button>
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
          {saveStatus}
        </span>
      </div>

      {/* Metadata bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '0 0 12px',
      }}>
        <span style={{
          background: 'var(--border)', borderRadius: 8,
          padding: '3px 10px',
          fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--accent)',
        }}>
          {workspace.charAt(0).toUpperCase() + workspace.slice(1)}
        </span>
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: 'var(--text-muted)' }}>
          {words} words
        </span>
      </div>

      {/* Colour picker */}
      <div style={{ display: 'flex', gap: 8, padding: '0 0 12px' }}>
        {NOTE_COLORS.map(c => (
          <button
            key={c}
            onClick={() => changeColor(c)}
            style={{
              width: 24, height: 24, borderRadius: '50%',
              background: c, border: 'none', cursor: 'pointer', flexShrink: 0,
              outline: color === c ? '2px solid var(--accent)' : 'none',
              outlineOffset: 2,
            }}
          />
        ))}
      </div>

      {/* Formatting toolbar */}
      <div className="no-scrollbar" style={{
        display: 'flex', alignItems: 'center',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        height: 44, overflowX: 'auto',
        flexShrink: 0,
      }}>
        <style>{`.toolbar-scroll::-webkit-scrollbar{display:none}`}</style>
        {toolbarBtns.map(({ Icon, action }, i) => (
          <button
            key={i}
            onMouseDown={e => { e.preventDefault(); action() }}
            style={{
              width: 44, height: 44, flexShrink: 0,
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Icon size={18} color="var(--text-muted)" />
          </button>
        ))}
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleEditorInput}
        className="note-editor"
        style={{
          flex: 1, background: color,
          color: 'var(--text)',
          fontFamily: 'Inter, sans-serif', fontSize: 15, lineHeight: '24px',
          padding: 20, outline: 'none', minHeight: 400,
        }}
      />
    </div>
  )
}
