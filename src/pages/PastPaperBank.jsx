import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Pencil, X, FolderPlus, Folder } from "lucide-react";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const quillStyles = `
.ql-arrow-right::after { content: '→'; font-size: 16px; }
.ql-arrow-both::after { content: '⇌'; font-size: 16px; }
.ql-table-insert::after { content: '▦'; font-size: 14px; }
.ql-fraction::after { content: '½'; font-size: 14px; }
.ql-delta::after { content: 'Δ'; font-size: 14px; }
.ql-symbols::after { content: 'π'; font-size: 14px; }
.ql-editor table { border-collapse: collapse; width: 100%; margin: 10px 0; }
.ql-editor td, .ql-editor th { border: 1px solid #000; padding: 8px 12px; min-width: 60px; }
.ql-editor img { cursor: pointer; display: inline-block; vertical-align: middle; margin: 2px; }
.ql-editor img.selected-image { outline: 2px solid #3b82f6; outline-offset: 2px; }
.question-preview img { display: inline-block !important; vertical-align: middle; margin: 2px 4px; }
.question-content img, .ql-editor img { max-width: 100%; height: auto !important; }
.question-preview p { display: inline; }
.question-preview table { display: none; }
.question-preview { overflow: hidden; text-overflow: ellipsis; }
`;

const insertSymbolUser = (quill, symbol) => {
    const range = quill.getSelection(true);
    quill.insertText(range.index, symbol, 'user');
    quill.setSelection(range.index + symbol.length);
};

const insertFraction = (quill, numerator, denominator) => {
    const range = quill.getSelection(true);
    const superscripts = {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
    const subscripts = {'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉'};
    
    let supNum = numerator.split('').map(c => superscripts[c] || c).join('');
    let subDen = denominator.split('').map(c => subscripts[c] || c).join('');
    const fractionText = `${supNum}⁄${subDen}`;
    
    quill.insertText(range.index, fractionText, 'user');
    quill.setSelection(range.index + fractionText.length);
};

const insertTable = (quill, rows, cols) => {
    const range = quill.getSelection(true);
    let tableHtml = '<table style="border-collapse: collapse; width: 100%; margin: 10px 0; font-family: inherit;">';
    for (let r = 0; r < rows; r++) {
        tableHtml += '<tr>';
        for (let c = 0; c < cols; c++) {
            const cellStyle = 'border: 1px solid #000; padding: 8px 12px; min-width: 60px; background: #fff;';
            tableHtml += `<td style="${cellStyle}" contenteditable="true">&nbsp;</td>`;
        }
        tableHtml += '</tr>';
    }
    tableHtml += '</table><p><br></p>';
    
    const delta = quill.clipboard.convert(tableHtml);
    quill.updateContents(delta, 'user');
};

const createQuillModules = (onTableClick, onFractionClick, onSymbolClick) => ({
    toolbar: {
        container: [
            ['bold', 'italic', 'underline'],
            [{ 'script': 'sub'}, { 'script': 'super' }],
            [{ 'list': 'bullet' }],
            ['arrow-right', 'arrow-both'],
            ['fraction', 'delta', 'symbols'],
            ['table-insert'],
            ['image'],
            ['clean']
        ],
        handlers: {
            'arrow-right': function() { insertSymbolUser(this.quill, '→'); },
            'arrow-both': function() { insertSymbolUser(this.quill, '⇌'); },
            'delta': function() { insertSymbolUser(this.quill, 'Δ'); },
            'table-insert': function() { onTableClick(this.quill); },
            'fraction': function() { onFractionClick(this.quill); },
            'symbols': function() { onSymbolClick(this.quill); }
        }
    }
});

const quillFormats = [
    'bold', 'italic', 'underline',
    'script',
    'list',
    'image',
    'width', 'height', 'style',
    'table', 'td', 'tr', 'tbody'
];

const UNITS = [
  "Topic 1 - Planet Earth",
  "Topic 2 - Microscopic World (I)",
  "Topic 3 - Metals",
  "Topic 4 - Acids and Bases",
  "Topic 5 - Fossil Fuels and Carbon Compounds",
  "Topic 6 - Microscopic World (II)",
  "Topic 7 - Redox Reactions, Chemical Cells and Electrolysis",
  "Topic 8 - Chemical Reactions and Energy",
  "Topic 9 - Rate of Reaction",
  "Topic 10 - Chemical Equilibrium",
  "Topic 11 - Chemistry of Carbon Compounds",
  "Topic 12 - Patterns in the Chemical World",
  "Elective 1 - Industrial Chemistry",
  "Elective 3 - Analytical Chemistry"
];

const DASHBOARD_PASSWORD = 'Sabrina070928';

export default function PastPaperBank() {
  const urlParams = new URLSearchParams(window.location.search);
  const authFromUrl = urlParams.get('auth') === 'true';
  
  const [isAuthenticated, setIsAuthenticated] = useState(authFromUrl);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedUnit, setSelectedUnit] = useState("all");
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [newYear, setNewYear] = useState('');
  const [showYearDialog, setShowYearDialog] = useState(false);
  
  const [tableDialog, setTableDialog] = useState({ open: false, rows: 2, cols: 2 });
  const [fractionDialog, setFractionDialog] = useState({ open: false, numerator: '', denominator: '' });
  const [symbolDialog, setSymbolDialog] = useState({ open: false });
  const [imageResizeDialog, setImageResizeDialog] = useState({ open: false, img: null, width: 200, imgSrc: '' });
  const activeQuillRef = React.useRef(null);
  
  const queryClient = useQueryClient();

  const handlePasswordSubmit = () => {
    if (passwordInput === DASHBOARD_PASSWORD) {
      setIsAuthenticated(true);
      setPasswordError('');
    } else {
      setPasswordError('Incorrect password');
      setPasswordInput('');
    }
  };

  const { data: questions, isLoading: isLoadingQuestions } = useQuery({
      queryKey: ['pastPaperQuestions'],
      queryFn: () => base44.entities.PastPaperQuestion.list('created_date', 500),
      initialData: [],
  });

  const [newQuestion, setNewQuestion] = useState({
      year: '',
      unit: UNITS[0],
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      difficulty: 'Medium',
      explanation: ''
  });

  const resetNewQuestion = () => {
      setNewQuestion({
          year: selectedYear !== "all" ? selectedYear : '',
          unit: UNITS[0],
          question: '',
          options: ['', '', '', ''],
          correctIndex: 0,
          difficulty: 'Medium',
          explanation: ''
      });
      setEditingQuestion(null);
  };

  const createQuestionMutation = useMutation({
      mutationFn: (data) => base44.entities.PastPaperQuestion.create(data),
      onSuccess: (_, variables) => {
          const lastYear = variables.year;
          queryClient.invalidateQueries({ queryKey: ['pastPaperQuestions'] });
          setNewQuestion({
              year: lastYear,
              unit: UNITS[0],
              question: '',
              options: ['', '', '', ''],
              correctIndex: 0,
              difficulty: 'Medium',
              explanation: ''
          });
          setEditingQuestion(null);
          setFormKey(prev => prev + 1);
          alert("Past paper question added successfully!");
      }
  });

  const updateQuestionMutation = useMutation({
      mutationFn: ({ id, data }) => base44.entities.PastPaperQuestion.update(id, data),
      onSuccess: (_, variables) => {
          const lastYear = variables.data.year;
          queryClient.invalidateQueries({ queryKey: ['pastPaperQuestions'] });
          setNewQuestion({
              year: lastYear,
              unit: UNITS[0],
              question: '',
              options: ['', '', '', ''],
              correctIndex: 0,
              difficulty: 'Medium',
              explanation: ''
          });
          setEditingQuestion(null);
          setFormKey(prev => prev + 1);
          alert("Question updated!");
      }
  });

  const deleteQuestionMutation = useMutation({
      mutationFn: (id) => base44.entities.PastPaperQuestion.delete(id),
      onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['pastPaperQuestions'] });
      }
  });

  const handleTableClick = React.useCallback((quill) => {
      activeQuillRef.current = quill;
      setTableDialog({ open: true, quill: null, rows: 2, cols: 2 });
  }, []);

  const handleFractionClick = React.useCallback((quill) => {
      activeQuillRef.current = quill;
      setFractionDialog({ open: true, numerator: '', denominator: '' });
  }, []);

  const handleSymbolClick = React.useCallback((quill) => {
      activeQuillRef.current = quill;
      setSymbolDialog({ open: true });
  }, []);

  const handleInsertFraction = () => {
      if (activeQuillRef.current && fractionDialog.numerator && fractionDialog.denominator) {
          insertFraction(activeQuillRef.current, fractionDialog.numerator, fractionDialog.denominator);
      }
      activeQuillRef.current = null;
      setFractionDialog({ open: false, numerator: '', denominator: '' });
  };

  const handleInsertSymbol = (symbol) => {
      if (activeQuillRef.current) {
          insertSymbolUser(activeQuillRef.current, symbol);
      }
      activeQuillRef.current = null;
      setSymbolDialog({ open: false });
  };

  const handleInsertTable = () => {
      if (activeQuillRef.current) {
          insertTable(activeQuillRef.current, tableDialog.rows, tableDialog.cols);
      }
      activeQuillRef.current = null;
      setTableDialog({ open: false, rows: 2, cols: 2 });
  };

  const handleEditQuestion = (q) => {
      setEditingQuestion(null);
      setTimeout(() => {
          setEditingQuestion({
              id: q.id,
              year: q.year,
              unit: q.unit,
              question: q.question || '',
              options: q.options ? [...q.options] : ['', '', '', ''],
              correctIndex: q.correctIndex ?? 0,
              difficulty: q.difficulty || 'Medium',
              explanation: q.explanation || ''
          });
      }, 50);
  };

  const handleUpdateQuestion = () => {
      if (!editingQuestion) return;
      const { id, ...data } = editingQuestion;
      updateQuestionMutation.mutate({ id, data });
  };

  const handleAddQuestion = () => {
      const stripHtml = (html) => html?.replace(/<[^>]*>/g, '').trim() || '';
      if (!newQuestion.year || !stripHtml(newQuestion.question) || newQuestion.options.some(o => !stripHtml(o))) {
          alert("Please fill in year, question and all options.");
          return;
      }
      createQuestionMutation.mutate(newQuestion);
  };

  const handleCreateYear = () => {
      if (!newYear.trim()) {
          alert('Please enter a year (e.g., 2024)');
          return;
      }
      const yearValue = newYear.trim();
      
      // Check if year already exists
      if (years.includes(yearValue)) {
          alert('This year already exists!');
          return;
      }
      
      // Create a placeholder question to establish the year
      createQuestionMutation.mutate({
          year: yearValue,
          unit: UNITS[0],
          question: `<p>Placeholder question for ${yearValue}</p>`,
          options: ['A', 'B', 'C', 'D'],
          correctIndex: 0,
          difficulty: 'Medium',
          explanation: 'This is a placeholder. Please edit or delete this question.'
      });
      
      setSelectedYear(yearValue);
      setNewQuestion(prev => ({ ...prev, year: yearValue }));
      setNewYear('');
      setShowYearDialog(false);
      alert(`Year ${yearValue} created! A placeholder question was added. You can now add more questions or edit/delete the placeholder.`);
  };

  const years = [...new Set(questions.map(q => q.year))].sort((a, b) => {
    // Sort by the earliest created_date of questions in each year
    const aEarliest = Math.min(...questions.filter(q => q.year === a).map(q => new Date(q.created_date).getTime()));
    const bEarliest = Math.min(...questions.filter(q => q.year === b).map(q => new Date(q.created_date).getTime()));
    return aEarliest - bEarliest;
  });
  const filteredQuestions = questions.filter(q => 
      (selectedYear === "all" || q.year === selectedYear) &&
      (selectedUnit === "all" || q.unit === selectedUnit)
  );

  const quillModules = React.useMemo(() => createQuillModules(handleTableClick, handleFractionClick, handleSymbolClick), [handleTableClick, handleFractionClick, handleSymbolClick]);

  React.useEffect(() => {
    if (!isAuthenticated) return;
    
    const handleImageClick = (e) => {
      if (e.target.tagName === 'IMG' && e.target.closest('.ql-editor')) {
        e.stopPropagation();
        document.querySelectorAll('.ql-editor img.selected-image').forEach(img => {
          img.classList.remove('selected-image');
        });
        e.target.classList.add('selected-image');
        const currentWidth = e.target.width || e.target.naturalWidth || 200;
        setImageResizeDialog({ open: true, img: e.target, width: currentWidth, imgSrc: e.target.src });
      }
    };
    document.addEventListener('click', handleImageClick);
    return () => document.removeEventListener('click', handleImageClick);
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-slate-600">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Folder className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-xl">HKDSE Past Paper Bank</CardTitle>
            <p className="text-sm text-slate-500">Enter password to access</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {passwordError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
                {passwordError}
              </div>
            )}
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handlePasswordSubmit()}
                placeholder="Enter password"
                className="mt-1"
              />
            </div>
            <Button onClick={handlePasswordSubmit} className="w-full">
              Enter
            </Button>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => window.location.href = '/ChemistryBattle'}
            >
              Back to Game
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen bg-slate-50">
      <style>{quillStyles}</style>

      {/* Dialogs */}
      {tableDialog.open && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-80 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Insert Table</h3>
              <button onClick={() => setTableDialog({ open: false, rows: 2, cols: 2 })}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <Label>Rows</Label>
                <Input 
                  type="number" 
                  min="1" 
                  max="10" 
                  value={tableDialog.rows} 
                  onChange={(e) => setTableDialog({...tableDialog, rows: parseInt(e.target.value) || 1})}
                />
              </div>
              <div>
                <Label>Columns</Label>
                <Input 
                  type="number" 
                  min="1" 
                  max="10" 
                  value={tableDialog.cols} 
                  onChange={(e) => setTableDialog({...tableDialog, cols: parseInt(e.target.value) || 1})}
                />
              </div>
              <Button onClick={handleInsertTable} className="w-full">Insert Table</Button>
            </div>
          </div>
        </div>
      )}

      {fractionDialog.open && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-80 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Insert Fraction</h3>
              <button onClick={() => setFractionDialog({ open: false, numerator: '', denominator: '' })}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <Label>Numerator</Label>
                <Input 
                  value={fractionDialog.numerator} 
                  onChange={(e) => setFractionDialog({...fractionDialog, numerator: e.target.value})}
                  placeholder="e.g. 1"
                />
              </div>
              <div>
                <Label>Denominator</Label>
                <Input 
                  value={fractionDialog.denominator} 
                  onChange={(e) => setFractionDialog({...fractionDialog, denominator: e.target.value})}
                  placeholder="e.g. 2"
                />
              </div>
              <Button onClick={handleInsertFraction} className="w-full" disabled={!fractionDialog.numerator || !fractionDialog.denominator}>Insert Fraction</Button>
            </div>
          </div>
        </div>
      )}

      {imageResizeDialog.open && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
          <div className="bg-white rounded-lg p-6 w-96 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Resize Image</h3>
              <button onClick={() => setImageResizeDialog({ open: false, img: null, width: 200, imgSrc: '' })}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <Label>Width (px)</Label>
                <input 
                  type="number" 
                  min="50" 
                  max="800" 
                  value={imageResizeDialog.width}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (!isNaN(val)) {
                      setImageResizeDialog(prev => ({...prev, width: val}));
                    }
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {[50, 100, 150, 200, 300, 400].map(size => (
                  <Button 
                    key={size} 
                    size="sm" 
                    variant={imageResizeDialog.width === size ? "default" : "outline"}
                    onClick={() => setImageResizeDialog(prev => ({...prev, width: size}))}
                  >
                    {size}px
                  </Button>
                ))}
              </div>
              {imageResizeDialog.imgSrc && (
                <div className="border rounded p-2 bg-slate-50 text-center">
                  <p className="text-xs text-slate-500 mb-2">Preview:</p>
                  <img 
                    src={imageResizeDialog.imgSrc} 
                    alt="Preview" 
                    style={{ width: `${imageResizeDialog.width}px`, maxWidth: '100%' }}
                    className="mx-auto"
                  />
                </div>
              )}
              <Button 
                onClick={() => {
                  const newWidth = imageResizeDialog.width;
                  const imgSrc = imageResizeDialog.imgSrc;

                  const updateHtmlWithNewWidth = (html) => {
                    if (!html || !imgSrc) return html;
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = html;
                    const images = tempDiv.querySelectorAll('img');
                    images.forEach(img => {
                      if (img.src === imgSrc || img.getAttribute('src') === imgSrc) {
                        img.setAttribute('width', newWidth);
                        img.style.width = `${newWidth}px`;
                        img.style.height = 'auto';
                      }
                    });
                    return tempDiv.innerHTML;
                  };

                  if (editingQuestion) {
                    setEditingQuestion(prev => ({
                      ...prev,
                      question: updateHtmlWithNewWidth(prev.question),
                      explanation: updateHtmlWithNewWidth(prev.explanation),
                      options: prev.options.map(opt => updateHtmlWithNewWidth(opt))
                    }));
                  } else {
                    setNewQuestion(prev => ({
                      ...prev,
                      question: updateHtmlWithNewWidth(prev.question),
                      explanation: updateHtmlWithNewWidth(prev.explanation),
                      options: prev.options.map(opt => updateHtmlWithNewWidth(opt))
                    }));
                  }

                  if (imageResizeDialog.img) {
                    imageResizeDialog.img.setAttribute('width', newWidth);
                    imageResizeDialog.img.style.width = `${newWidth}px`;
                    imageResizeDialog.img.style.height = 'auto';
                    imageResizeDialog.img.classList.remove('selected-image');
                  }

                  setImageResizeDialog({ open: false, img: null, width: 200, imgSrc: '' });
                }} 
                className="w-full"
              >
                Apply Size
              </Button>
            </div>
          </div>
        </div>
      )}

      {symbolDialog.open && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-96 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Insert Symbol</h3>
              <button onClick={() => setSymbolDialog({ open: false })}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <Label className="text-sm text-slate-600">Greek Letters</Label>
                <div className="grid grid-cols-8 gap-2 mt-2">
                  {['α', 'β', 'γ', 'δ', 'ε', 'θ', 'λ', 'μ', 'π', 'σ', 'φ', 'ω', 'Δ', 'Σ', 'Ω', 'Φ'].map(s => (
                    <button key={s} onClick={() => handleInsertSymbol(s)} className="w-10 h-10 border rounded hover:bg-blue-50 text-lg">{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-sm text-slate-600">Chemistry & Math</Label>
                <div className="grid grid-cols-8 gap-2 mt-2">
                  {['→', '⇌', '↔', '↑', '↓', '±', '×', '÷', '≈', '≠', '≤', '≥', '∞', '°', '·', '•'].map(s => (
                    <button key={s} onClick={() => handleInsertSymbol(s)} className="w-10 h-10 border rounded hover:bg-blue-50 text-lg">{s}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Year Dialog */}
      {showYearDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-80 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Create Year Folder</h3>
              <button onClick={() => setShowYearDialog(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <Label>Examination Year</Label>
                <Input 
                  value={newYear} 
                  onChange={(e) => setNewYear(e.target.value)}
                  placeholder="e.g., 2024"
                />
              </div>
              <Button onClick={handleCreateYear} className="w-full">Create Folder</Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">HKDSE Past Paper Question Bank</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.location.href = '/TeacherDashboard?auth=true'}>
            Teacher Dashboard
          </Button>
          <Button variant="outline" onClick={() => window.location.href = '/ChemistryBattle'}>
            Back to Game
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Year Filter and Create */}
        <div className="flex gap-4 items-end bg-white p-4 rounded-lg border">
          <div className="flex-1">
            <Label>Filter by Year</Label>
            <div className="flex gap-2 flex-wrap mt-2">
              <Button 
                size="sm" 
                variant={selectedYear === "all" ? "default" : "outline"}
                onClick={() => setSelectedYear("all")}
              >
                All ({questions.length})
              </Button>
              {years.map(y => {
                const count = questions.filter(q => q.year === y).length;
                return (
                  <Button 
                    key={y} 
                    size="sm" 
                    variant={selectedYear === y ? "default" : "outline"}
                    onClick={() => setSelectedYear(y)}
                  >
                    <Folder className="w-3 h-3 mr-1" /> {y} ({count})
                  </Button>
                );
              })}
            </div>
          </div>
          <Button 
            onClick={() => setShowYearDialog(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            <FolderPlus className="w-4 h-4 mr-1" /> Create Year
          </Button>
        </div>

        {/* Unit Filter */}
        <div className="flex flex-wrap gap-2 bg-white p-3 rounded-lg border">
          <Button 
            size="sm" 
            variant={selectedUnit === "all" ? "default" : "outline"}
            onClick={() => setSelectedUnit("all")}
            className="text-xs"
          >
            All Units ({questions.length})
          </Button>
          {UNITS.map(u => {
            const count = questions.filter(q => q.unit === u).length;
            return (
              <Button 
                key={u} 
                size="sm" 
                variant={selectedUnit === u ? "default" : "outline"}
                onClick={() => setSelectedUnit(u)}
                className="text-xs"
              >
                {u.split(' - ')[0]} ({count})
              </Button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <Card className="lg:col-span-1 h-fit" key={editingQuestion ? `edit-${editingQuestion.id}` : `new-${formKey}`}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {editingQuestion ? 'Edit Question' : 'Add New Question'}
                {editingQuestion && (
                  <Button size="sm" variant="ghost" onClick={() => setEditingQuestion(null)}>
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Year</Label>
                <Select 
                  value={editingQuestion ? editingQuestion.year : newQuestion.year} 
                  onValueChange={(v) => editingQuestion 
                    ? setEditingQuestion({...editingQuestion, year: v})
                    : setNewQuestion({...newQuestion, year: v})
                  }
                >
                  <SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger>
                  <SelectContent>
                    {years.length === 0 ? (
                      <SelectItem value="__empty__" disabled>No years created yet</SelectItem>
                    ) : (
                      years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Unit</Label>
                <Select 
                  value={editingQuestion ? editingQuestion.unit : newQuestion.unit} 
                  onValueChange={(v) => editingQuestion 
                    ? setEditingQuestion({...editingQuestion, unit: v})
                    : setNewQuestion({...newQuestion, unit: v})
                  }
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{UNITS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Difficulty</Label>
                <Select 
                  value={editingQuestion ? editingQuestion.difficulty : newQuestion.difficulty} 
                  onValueChange={(v) => editingQuestion
                    ? setEditingQuestion({...editingQuestion, difficulty: v})
                    : setNewQuestion({...newQuestion, difficulty: v})
                  }
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Easy">Easy</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Question (Rich Text)</Label>
                <ReactQuill 
                  theme="snow" 
                  value={editingQuestion ? editingQuestion.question : newQuestion.question} 
                  onChange={(v) => {
                    if (editingQuestion) {
                      setEditingQuestion(prev => ({...prev, question: v}));
                    } else {
                      setNewQuestion(prev => ({...prev, question: v}));
                    }
                  }}
                  modules={quillModules}
                  formats={quillFormats}
                  className="bg-white"
                />
              </div>
              <div>
                <Label>Options (Rich Text)</Label>
                <div className="grid gap-2 mt-1">
                  {(editingQuestion ? editingQuestion.options : newQuestion.options).map((opt, i) => (
                    <div key={i} className="flex gap-2 items-start">
                      <div 
                        className={`w-6 h-6 mt-2 rounded-full border flex items-center justify-center text-xs cursor-pointer flex-shrink-0 ${(editingQuestion ? editingQuestion.correctIndex : newQuestion.correctIndex) === i ? 'bg-green-500 text-white' : 'bg-slate-100'}`} 
                        onClick={() => editingQuestion
                          ? setEditingQuestion({...editingQuestion, correctIndex: i})
                          : setNewQuestion({...newQuestion, correctIndex: i})
                        }
                      >
                        {String.fromCharCode(65 + i)}
                      </div>
                      <div className="flex-1">
                        <ReactQuill 
                          theme="snow" 
                          value={opt} 
                          onChange={(v) => {
                            if (editingQuestion) {
                              setEditingQuestion(prev => {
                                const newOpts = [...prev.options];
                                newOpts[i] = v;
                                return {...prev, options: newOpts};
                              });
                            } else {
                              setNewQuestion(prev => {
                                const newOpts = [...prev.options];
                                newOpts[i] = v;
                                return {...prev, options: newOpts};
                              });
                            }
                          }}
                          modules={quillModules}
                          formats={quillFormats}
                          className="bg-white [&_.ql-editor]{min-height: [40px] py-1}"
                          placeholder={`Option ${String.fromCharCode(65 + i)}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label>Explanation</Label>
                <ReactQuill 
                  theme="snow" 
                  value={editingQuestion ? editingQuestion.explanation : newQuestion.explanation} 
                  onChange={(v) => {
                    if (editingQuestion) {
                      setEditingQuestion(prev => ({...prev, explanation: v}));
                    } else {
                      setNewQuestion(prev => ({...prev, explanation: v}));
                    }
                  }}
                  modules={quillModules}
                  formats={quillFormats}
                  className="bg-white"
                />
              </div>
              {editingQuestion ? (
                <Button onClick={handleUpdateQuestion} className="w-full bg-green-600 hover:bg-green-700 text-white" disabled={updateQuestionMutation.isPending}>
                  {updateQuestionMutation.isPending ? 'Updating...' : 'Update Question'}
                </Button>
              ) : (
                <Button onClick={handleAddQuestion} className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={createQuestionMutation.isPending}>
                  <Plus className="w-4 h-4 mr-1" /> {createQuestionMutation.isPending ? 'Adding...' : 'Add Question'}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Question List */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>
                {selectedYear === "all" ? "All Years" : selectedYear} 
                {selectedUnit !== "all" && ` - ${selectedUnit}`} 
                ({filteredQuestions.length} questions)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border max-h-[800px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Year</TableHead>
                      <TableHead className="w-[300px]">Question</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Diff</TableHead>
                      <TableHead className="w-[80px]">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredQuestions.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No questions found.</TableCell></TableRow>
                    ) : (
                      filteredQuestions.map((q) => (
                        <TableRow key={q.id}>
                          <TableCell className="font-bold text-blue-600">{q.year}</TableCell>
                          <TableCell className="max-w-[300px]">
                            <div className="font-medium line-clamp-2 overflow-hidden question-preview" dangerouslySetInnerHTML={{__html: q.question}} />
                            <div className="text-xs text-slate-400 line-clamp-1 overflow-hidden question-preview" dangerouslySetInnerHTML={{__html: `Ans: ${q.options[q.correctIndex]}`}} />
                          </TableCell>
                          <TableCell className="text-xs whitespace-nowrap">{q.unit.split(' - ')[0]}</TableCell>
                          <TableCell className="whitespace-nowrap">
                            <span className={`text-xs px-2 py-1 rounded ${q.difficulty === 'Hard' ? 'bg-red-100 text-red-700' : q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                              {q.difficulty}
                            </span>
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="text-blue-500 hover:bg-blue-50" onClick={() => handleEditQuestion(q)}>
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50" onClick={() => {
                                if(confirm('Delete this question?')) deleteQuestionMutation.mutate(q.id);
                              }}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}