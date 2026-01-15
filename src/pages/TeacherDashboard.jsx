import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Search, Download, RefreshCcw, Plus, Trash2, LayoutDashboard, Database, Trophy, X, Pencil, Eye, CheckCircle, XCircle, Users, History, User, Coins, Star, Flame, Settings, Save, FileText, Calendar, Send, Bell, Folder, Upload, File } from "lucide-react";
import { format } from "date-fns";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// Custom styles for arrow, table, and math buttons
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
.ql-inline-images::after { content: '🖼️'; font-size: 14px; }
.ql-editor .inline-image-row { display: inline-flex; gap: 8px; align-items: center; flex-wrap: wrap; }
/* Question preview styling - respect saved width */
.question-preview img { display: inline-block !important; vertical-align: middle; margin: 2px 4px; }
/* Full question display - respect saved width */
.question-content img, .ql-editor img { max-width: 100%; height: auto !important; }
.question-preview p { display: inline; }
.question-preview table { display: none; }
.question-preview { overflow: hidden; text-overflow: ellipsis; }
`;
import Leaderboard from "../components/battle/Leaderboard";
import ClassManagement from "./ClassManagement";
import TopicAccessControl from "./TopicAccessControl";

// Custom symbol insertion handlers
const insertSymbol = (quill, symbol) => {
    const range = quill.getSelection(true);
    quill.insertText(range.index, symbol);
    quill.setSelection(range.index + symbol.length);
};

// Insert fraction as text with unicode fraction slash
const insertFraction = (quill, numerator, denominator) => {
    const range = quill.getSelection(true);
    // Use superscript numerator + fraction slash + subscript denominator for better display
    const superscripts = {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
    const subscripts = {'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉'};
    
    let supNum = numerator.split('').map(c => superscripts[c] || c).join('');
    let subDen = denominator.split('').map(c => subscripts[c] || c).join('');
    const fractionText = `${supNum}⁄${subDen}`;
    
    quill.insertText(range.index, fractionText, 'user');
    quill.setSelection(range.index + fractionText.length);
};

// Insert symbol with 'user' source to ensure it triggers onChange properly
const insertSymbolUser = (quill, symbol) => {
    const range = quill.getSelection(true);
    quill.insertText(range.index, symbol, 'user');
    quill.setSelection(range.index + symbol.length);
};

// Insert table function
const insertTable = (quill, rows, cols) => {
    const range = quill.getSelection(true);
    let tableHtml = '<table style="border-collapse: collapse; width: 100%; margin: 8px 0;"><tbody>';
    for (let r = 0; r < rows; r++) {
        tableHtml += '<tr>';
        for (let c = 0; c < cols; c++) {
            tableHtml += '<td style="border: 1px solid #ccc; padding: 8px; min-width: 50px;">&nbsp;</td>';
        }
        tableHtml += '</tr>';
    }
    tableHtml += '</tbody></table><p><br></p>';
    quill.clipboard.dangerouslyPasteHTML(range.index, tableHtml);
};

// ReactQuill modules - will be created dynamically to access state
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

const DEFAULT_UNITS = [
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

export default function TeacherDashboard() {
  // Check if authenticated via URL param (from ChemistryBattle dialog)
  const urlParams = new URLSearchParams(window.location.search);
  const authFromUrl = urlParams.get('auth') === 'true';
  
  const [isAuthenticated, setIsAuthenticated] = useState(authFromUrl);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  const [searchTerm, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedResults, setSelectedResults] = useState([]);
  const [viewingResult, setViewingResult] = useState(null);
  const [tableDialog, setTableDialog] = useState({ open: false, rows: 2, cols: 2 });
  const [fractionDialog, setFractionDialog] = useState({ open: false, numerator: '', denominator: '' });
  const [symbolDialog, setSymbolDialog] = useState({ open: false });
  const [imageResizeDialog, setImageResizeDialog] = useState({ open: false, img: null, width: 200, imgSrc: '' });
  const [selectedUnit, setSelectedUnit] = useState("all");
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const activeQuillRef = React.useRef(null);
  const queryClient = useQueryClient();
  
  // Custom topics state - load from localStorage
  const [customTopics, setCustomTopics] = useState(() => {
    try {
      const saved = localStorage.getItem('teacher_custom_topics');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showNewTopicDialog, setShowNewTopicDialog] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');

  const handlePasswordSubmit = () => {
    if (passwordInput === DASHBOARD_PASSWORD) {
      setIsAuthenticated(true);
      setPasswordError('');
    } else {
      setPasswordError('Incorrect password');
      setPasswordInput('');
    }
  };

  // Dashboard Data
  const { data: results, isLoading, refetch } = useQuery({
    queryKey: ['gameResults'],
    queryFn: () => base44.entities.GameResult.list('-created_date', 999999), 
    initialData: [],
  });

  // User List Data - refetch every 10 seconds to show live status
  const { data: users, isLoading: isLoadingUsers, refetch: refetchUsers } = useQuery({
    queryKey: ['userPokemon'],
    queryFn: () => base44.entities.UserPokemon.list('-created_date', 500),
    initialData: [],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  // State for viewing user activity
  const [viewingUserActivity, setViewingUserActivity] = useState(null);
  const [userActivityResults, setUserActivityResults] = useState([]);
  const [loadingUserActivity, setLoadingUserActivity] = useState(false);

  // State for viewing user profile
  const [viewingUserProfile, setViewingUserProfile] = useState(null);

  // Admin control state
  const [editingUserData, setEditingUserData] = useState({});
  const [savingUser, setSavingUser] = useState(null);

  // Update Log state
  const [showUpdateLogDialog, setShowUpdateLogDialog] = useState(false);
  const [editingUpdateLog, setEditingUpdateLog] = useState(null);
  const [newUpdateLog, setNewUpdateLog] = useState({ version: '', date: '', changes: [''] });

  // Push Message state
  const [pushMessageTitle, setPushMessageTitle] = useState('');
  const [pushMessageContent, setPushMessageContent] = useState(['']);

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id) => base44.entities.UserPokemon.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPokemon'] });
    }
  });

  // Update user mutation for admin control
  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UserPokemon.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPokemon'] });
      setSavingUser(null);
    }
  });

  const handleAdminSaveUser = (user) => {
    const edits = editingUserData[user.id];
    if (!edits) return;
    setSavingUser(user.id);
    updateUserMutation.mutate({
      id: user.id,
      data: {
        level: parseInt(edits.level) || user.level,
        xp: parseInt(edits.xp) || user.xp,
        coins: parseInt(edits.coins) || user.coins,
        currentStreak: parseInt(edits.currentStreak) || user.currentStreak,
        bestStreak: parseInt(edits.bestStreak) || user.bestStreak
      }
    });
  };

  const handleEditField = (userId, field, value) => {
    setEditingUserData(prev => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        [field]: value
      }
    }));
  };

  // Fetch user activity
  const handleViewUserActivity = async (user) => {
    setViewingUserActivity(user);
    setLoadingUserActivity(true);
    try {
      const results = await base44.entities.GameResult.filter({ playerEmail: user.userEmail }, '-created_date', 100);
      setUserActivityResults(results);
    } catch (e) {
      console.error(e);
      setUserActivityResults([]);
    }
    setLoadingUserActivity(false);
  };

  // Question Bank Data
  const { data: questions, isLoading: isLoadingQuestions } = useQuery({
      queryKey: ['questions'],
      queryFn: () => base44.entities.Question.list('-created_date', 500),
      initialData: [],
  });
  
  // Load custom topics from questions on mount and merge with localStorage
  React.useEffect(() => {
    if (questions && questions.length > 0) {
      const allUnits = [...new Set(questions.map(q => q.unit))];
      const customUnitsFromDb = allUnits.filter(u => !DEFAULT_UNITS.includes(u));
      
      setCustomTopics(prev => {
        const merged = [...new Set([...prev, ...customUnitsFromDb])];
        localStorage.setItem('teacher_custom_topics', JSON.stringify(merged));
        return merged;
      });
    }
  }, [questions]);
  
  // Save custom topics to localStorage whenever they change
  React.useEffect(() => {
    if (customTopics.length > 0) {
      localStorage.setItem('teacher_custom_topics', JSON.stringify(customTopics));
    }
  }, [customTopics]);
  
  // Merged units list
  const UNITS = React.useMemo(() => [...DEFAULT_UNITS, ...customTopics], [customTopics]);

  // New Question State
  const [newQuestion, setNewQuestion] = useState({
      unit: UNITS[0],
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      difficulty: 'Medium',
      explanation: ''
  });

  const resetNewQuestion = () => {
      setNewQuestion({
          unit: DEFAULT_UNITS[0],
          question: '',
          options: ['', '', '', ''],
          correctIndex: 0,
          difficulty: 'Medium',
          explanation: ''
      });
      setEditingQuestion(null);
  };
  
  const handleCreateNewTopic = () => {
    if (!newTopicName.trim()) {
      alert('Please enter a topic name');
      return;
    }
    
    const trimmedName = newTopicName.trim();
    
    // Check if topic already exists
    if (UNITS.includes(trimmedName)) {
      alert('This topic already exists!');
      return;
    }
    
    // Add to custom topics and save immediately
    const updatedTopics = [...customTopics, trimmedName];
    setCustomTopics(updatedTopics);
    localStorage.setItem('teacher_custom_topics', JSON.stringify(updatedTopics));
    
    // Set as selected unit and update form
    setSelectedUnit(trimmedName);
    setNewQuestion(prev => ({ ...prev, unit: trimmedName }));
    
    setNewTopicName('');
    setShowNewTopicDialog(false);
    alert(`Topic "${trimmedName}" created! You can now add questions to this topic.`);
  };

  const createQuestionMutation = useMutation({
      mutationFn: (data) => base44.entities.Question.create(data),
      onSuccess: (_, variables) => {
          const lastUnit = variables.unit;
          queryClient.invalidateQueries({ queryKey: ['questions'] });
          setNewQuestion({
              unit: lastUnit,
              question: '',
              options: ['', '', '', ''],
              correctIndex: 0,
              difficulty: 'Medium',
              explanation: ''
          });
          setEditingQuestion(null);
          setFormKey(prev => prev + 1);
          alert("Question added successfully!");
      }
  });

  // Challenge Sets Logic
  const [newSet, setNewSet] = useState({
      title: '',
      description: '',
      questionIds: [],
      difficulty: 'Medium',
      status: 'draft'
  });

  const { data: challengeSets, refetch: refetchSets } = useQuery({
      queryKey: ['challengeSets'],
      queryFn: () => base44.entities.ChallengeSet.list('-created_date', 50),
      initialData: []
  });

  const createSetMutation = useMutation({
      mutationFn: (data) => base44.entities.ChallengeSet.create(data),
      onSuccess: () => {
          refetchSets();
          setNewSet({ title: '', description: '', questionIds: [], difficulty: 'Medium', status: 'draft' });
          alert("Challenge Set Saved!");
      }
  });

  const updateSetMutation = useMutation({
      mutationFn: ({id, data}) => base44.entities.ChallengeSet.update(id, data),
      onSuccess: () => {
          refetchSets();
          alert("Challenge Set Updated!");
      }
  });

  const deleteSetMutation = useMutation({
      mutationFn: (id) => base44.entities.ChallengeSet.delete(id),
      onSuccess: () => refetchSets()
  });

  // Update Logs
  const { data: updateLogs, refetch: refetchUpdateLogs } = useQuery({
      queryKey: ['updateLogs'],
      queryFn: () => base44.entities.UpdateLog.list('-order', 50),
      initialData: []
  });

  const createUpdateLogMutation = useMutation({
      mutationFn: (data) => base44.entities.UpdateLog.create(data),
      onSuccess: () => {
          refetchUpdateLogs();
          setNewUpdateLog({ version: '', date: '', changes: [''] });
          setShowUpdateLogDialog(false);
      }
  });

  const updateUpdateLogMutation = useMutation({
      mutationFn: ({ id, data }) => base44.entities.UpdateLog.update(id, data),
      onSuccess: () => {
          refetchUpdateLogs();
          setEditingUpdateLog(null);
          setShowUpdateLogDialog(false);
      }
  });

  const deleteUpdateLogMutation = useMutation({
      mutationFn: (id) => base44.entities.UpdateLog.delete(id),
      onSuccess: () => refetchUpdateLogs()
  });

  // Push Messages
    const { data: pushMessages = [], refetch: refetchPushMessages } = useQuery({
        queryKey: ['pushMessages'],
        queryFn: () => base44.entities.PushMessage.list('-created_date', 20),
        initialData: []
    });

    // Files Management
    const { data: teacherFiles = [], refetch: refetchFiles } = useQuery({
        queryKey: ['teacherFiles'],
        queryFn: () => base44.entities.TeacherFile.list('-created_date', 200),
        initialData: []
    });

    const [currentFolder, setCurrentFolder] = useState(null);
    const [newFolderName, setNewFolderName] = useState('');
    const [uploadingFile, setUploadingFile] = useState(false);
    const [fileSortBy, setFileSortBy] = useState('name-asc');

  const createPushMessageMutation = useMutation({
      mutationFn: (data) => base44.entities.PushMessage.create(data),
      onSuccess: () => {
          refetchPushMessages();
          setPushMessageTitle('');
          setPushMessageContent(['']);
          alert('Push message sent!');
      }
  });

  const deletePushMessageMutation = useMutation({
      mutationFn: (id) => base44.entities.PushMessage.delete(id),
      onSuccess: () => refetchPushMessages()
  });

  const deactivatePushMessageMutation = useMutation({
      mutationFn: (id) => base44.entities.PushMessage.update(id, { isActive: false }),
      onSuccess: () => refetchPushMessages()
  });

  // File mutations
  const createFolderMutation = useMutation({
      mutationFn: (data) => base44.entities.TeacherFile.create(data),
      onSuccess: () => {
          refetchFiles();
          setNewFolderName('');
      }
  });

  const deleteFileMutation = useMutation({
      mutationFn: (id) => base44.entities.TeacherFile.delete(id),
      onSuccess: () => refetchFiles()
  });

  const handleCreateFolder = () => {
      if (!newFolderName.trim()) {
          alert('Please enter a folder name');
          return;
      }
      createFolderMutation.mutate({
          name: newFolderName.trim(),
          type: 'folder',
          parentId: currentFolder
      });
  };

  const handleFileUpload = async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      setUploadingFile(true);
      let successCount = 0;
      let failCount = 0;
      const failedFiles = [];

      try {
          for (const file of files) {
              try {
                  // Upload file
                  const { file_url } = await base44.integrations.Core.UploadFile({ file });

                  // Extract text content from file
                  const extractResult = await base44.integrations.Core.ExtractDataFromUploadedFile({
                      file_url,
                      json_schema: {
                          type: "object",
                          properties: {
                              content: { type: "string" }
                          }
                      }
                  });

                  const content = extractResult.status === 'success' ? extractResult.output?.content || '' : '';

                  // Save to database
                  await base44.entities.TeacherFile.create({
                      name: file.name,
                      type: 'file',
                      fileUrl: file_url,
                      parentId: currentFolder,
                      content: content,
                      fileType: file.name.split('.').pop()
                  });

                  successCount++;
              } catch (err) {
                  console.error('Failed to upload', file.name, err);
                  failCount++;
                  failedFiles.push(`${file.name} (${(file.size / 1024 / 1024).toFixed(1)}MB)`);
              }
          }

          refetchFiles();
          if (failCount === 0) {
              alert(`${successCount} file(s) uploaded successfully!`);
          } else {
              alert(`${successCount} uploaded successfully.\n\n${failCount} failed:\n${failedFiles.join('\n')}\n\nNote: Files larger than 10-50MB may fail due to platform limits.`);
          }
      } finally {
          setUploadingFile(false);
          e.target.value = '';
      }
  };

  const currentFolderFiles = teacherFiles.filter(f => f.parentId === currentFolder);

  const sortItems = (items) => {
      const sorted = [...items];
      switch (fileSortBy) {
          case 'name-asc':
              return sorted.sort((a, b) => a.name.localeCompare(b.name));
          case 'name-desc':
              return sorted.sort((a, b) => b.name.localeCompare(a.name));
          case 'date-desc':
              return sorted.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
          case 'date-asc':
              return sorted.sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
          case 'type':
              return sorted.sort((a, b) => (a.fileType || '').localeCompare(b.fileType || ''));
          default:
              return sorted;
      }
  };

  const folders = sortItems(currentFolderFiles.filter(f => f.type === 'folder'));
  const files = sortItems(currentFolderFiles.filter(f => f.type === 'file'));

  const getFolderPath = (folderId) => {
      if (!folderId) return 'Root';
      const folder = teacherFiles.find(f => f.id === folderId);
      return folder ? folder.name : 'Root';
  };

  const handleSaveSet = (status) => {
      if (!newSet.title) {
          alert("Please enter a title");
          return;
      }
      const user = { email: "teacher@example.com" }; // In real app use base44.auth.me()
      createSetMutation.mutate({ ...newSet, status, teacherEmail: user.email });
  };

  const toggleQuestionInSet = (qId) => {
      setNewSet(prev => {
          const exists = prev.questionIds.includes(qId);
          if (exists) return { ...prev, questionIds: prev.questionIds.filter(id => id !== qId) };
          return { ...prev, questionIds: [...prev.questionIds, qId] };
      });
  };

  const deleteQuestionMutation = useMutation({
      mutationFn: (id) => base44.entities.Question.delete(id),
      onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['questions'] });
      }
  });

  const deleteResultMutation = useMutation({
      mutationFn: async (ids) => {
          for (const id of ids) {
              await base44.entities.GameResult.delete(id);
          }
      },
      onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['gameResults'] });
          setSelectedResults([]);
      }
  });

  // Filter out teacher account from display and stats
  const visibleResults = results.filter(r => r.playerEmail !== 'mkc@bwlss.edu.hk');
  
  const filteredResults = visibleResults.filter(r => 
    (r.playerName?.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (r.unitChosen?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const exportCSV = () => {
    const headers = ["Player Name", "Email", "Unit", "Mistakes", "Outcome", "Date"];
    const rows = filteredResults.map(r => [
      r.playerName,
      r.playerEmail,
      r.unitChosen,
      r.mistakeCount,
      r.outcome,
      r.created_date ? format(new Date(r.created_date), 'dd/MM/yyyy HH:mm:ss') : ''
    ]);
    
    const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "chemistry_battle_results.csv";
    link.click();
  };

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
          const quill = activeQuillRef.current;
          const range = quill.getSelection() || { index: quill.getLength() - 1 };
          
          // Build Word-style HTML table
          let tableHtml = '<table style="border-collapse: collapse; width: 100%; margin: 10px 0; font-family: inherit;">';
          for (let r = 0; r < tableDialog.rows; r++) {
              tableHtml += '<tr>';
              for (let c = 0; c < tableDialog.cols; c++) {
                  const cellStyle = 'border: 1px solid #000; padding: 8px 12px; min-width: 60px; background: #fff;';
                  tableHtml += `<td style="${cellStyle}" contenteditable="true">&nbsp;</td>`;
              }
              tableHtml += '</tr>';
          }
          tableHtml += '</table><p><br></p>';
          
          // Use pasteHTML to insert
          const delta = quill.clipboard.convert(tableHtml);
          quill.updateContents(delta, 'user');
      }
      activeQuillRef.current = null;
      setTableDialog({ open: false, rows: 2, cols: 2 });
  };

  const updateQuestionMutation = useMutation({
      mutationFn: ({ id, data }) => base44.entities.Question.update(id, data),
      onSuccess: (_, variables) => {
          const lastUnit = variables.data.unit;
          queryClient.invalidateQueries({ queryKey: ['questions'] });
          setNewQuestion({
              unit: lastUnit,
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

  const handleEditQuestion = (q) => {
      // First clear, then set with a small delay to ensure React re-renders
      setEditingQuestion(null);
      setTimeout(() => {
          setEditingQuestion({
              id: q.id,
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

  const filteredQuestions = selectedUnit === "all" 
      ? questions 
      : questions.filter(q => q.unit === selectedUnit);

  const quillModules = React.useMemo(() => createQuillModules(handleTableClick, handleFractionClick, handleSymbolClick), [handleTableClick, handleFractionClick, handleSymbolClick]);

  // Handle image click for resizing - only on authenticated view
  React.useEffect(() => {
    if (!isAuthenticated) return;
    
    const handleImageClick = (e) => {
      if (e.target.tagName === 'IMG' && e.target.closest('.ql-editor')) {
        e.stopPropagation();
        // Remove previous selection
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

  const handleAddQuestion = () => {
      // Strip HTML tags to check if content exists
      const stripHtml = (html) => html?.replace(/<[^>]*>/g, '').trim() || '';
      if (!stripHtml(newQuestion.question) || newQuestion.options.some(o => !stripHtml(o))) {
          alert("Please fill in the question and all options.");
          return;
      }
      createQuestionMutation.mutate(newQuestion);
  };

  // Password protection screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-slate-600">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <LayoutDashboard className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-xl">Teacher Dashboard</CardTitle>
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
              Enter Dashboard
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
      
      {/* View Attempt Details Dialog */}
      {viewingResult && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b bg-slate-50">
              <div>
                <h3 className="font-bold text-lg">Attempt Details</h3>
                <p className="text-sm text-slate-500">
                  {viewingResult.playerName} • {viewingResult.unitChosen} • {viewingResult.outcome === 'Win' ? '✅ Win' : '❌ Loss'}
                </p>
              </div>
              <button onClick={() => setViewingResult(null)}>
                <X className="w-5 h-5 text-slate-500 hover:text-slate-700" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1">
              {viewingResult.questionLog && viewingResult.questionLog.length > 0 ? (
                <div className="space-y-4">
                  {viewingResult.questionLog.map((log, idx) => (
                    <div key={idx} className={`border rounded-lg p-4 ${log.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                      <div className="flex items-start gap-3">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${log.isCorrect ? 'bg-green-500' : 'bg-red-500'} text-white font-bold`}>
                          {log.isCorrect ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium mb-2" dangerouslySetInnerHTML={{ __html: log.questionText }} />
                          <div className="grid gap-1">
                            {log.options?.map((opt, optIdx) => (
                              <div 
                                key={optIdx} 
                                className={`text-sm px-3 py-1.5 rounded flex items-center gap-2 ${
                                  optIdx === log.correctIndex 
                                    ? 'bg-green-200 text-green-800 font-medium' 
                                    : optIdx === log.selectedIndex && !log.isCorrect
                                      ? 'bg-red-200 text-red-800'
                                      : 'bg-white border'
                                }`}
                              >
                                <span className="font-mono text-xs">{String.fromCharCode(65 + optIdx)}.</span>
                                <span dangerouslySetInnerHTML={{ __html: opt }} />
                                {optIdx === log.correctIndex && <span className="ml-auto text-xs">✓ Correct</span>}
                                {optIdx === log.selectedIndex && optIdx !== log.correctIndex && <span className="ml-auto text-xs">✗ Selected</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  No detailed question log available for this attempt.
                </div>
              )}
            </div>
            <div className="p-4 border-t bg-slate-50">
              <div className="flex justify-between items-center">
                <div className="text-sm text-slate-600">
                  Total: {viewingResult.questionLog?.length || 0} questions • 
                  Correct: {viewingResult.questionLog?.filter(q => q.isCorrect).length || 0} • 
                  Wrong: {viewingResult.questionLog?.filter(q => !q.isCorrect).length || 0}
                </div>
                <Button onClick={() => setViewingResult(null)}>Close</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table Insert Dialog */}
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

      {/* Fraction Insert Dialog */}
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
                <Label>Numerator (分子)</Label>
                <Input 
                  value={fractionDialog.numerator} 
                  onChange={(e) => setFractionDialog({...fractionDialog, numerator: e.target.value})}
                  placeholder="e.g. 1"
                />
              </div>
              <div>
                <Label>Denominator (分母)</Label>
                <Input 
                  value={fractionDialog.denominator} 
                  onChange={(e) => setFractionDialog({...fractionDialog, denominator: e.target.value})}
                  placeholder="e.g. 2"
                />
              </div>
              <div className="text-center text-2xl text-slate-600 py-2">
                Preview: <span style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', lineHeight: 1}}>
                  <span style={{borderBottom: '1px solid currentColor', padding: '0 4px'}}>{fractionDialog.numerator || '?'}</span>
                  <span style={{padding: '0 4px'}}>{fractionDialog.denominator || '?'}</span>
                </span>
              </div>
              <Button onClick={handleInsertFraction} className="w-full" disabled={!fractionDialog.numerator || !fractionDialog.denominator}>Insert Fraction</Button>
            </div>
          </div>
        </div>
      )}

      {/* Image Resize Dialog */}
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
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                  <p className="text-xs text-slate-500 mb-2">Preview ({imageResizeDialog.width}px):</p>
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

                // Update the HTML content by finding and replacing the image with new width using regex
                const updateHtmlWithNewWidth = (html) => {
                  if (!html || !imgSrc) return html;

                  // Create a temporary div to parse and modify the HTML
                  const tempDiv = document.createElement('div');
                  tempDiv.innerHTML = html;

                  // Find all images and update the one with matching src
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

                // Also update the DOM element directly for immediate visual feedback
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

      {/* Symbol Picker Dialog */}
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
              <div>
                <Label className="text-sm text-slate-600">Units & Others</Label>
                <div className="grid grid-cols-8 gap-2 mt-2">
                  {['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁻', '⁺', '₀', '₁', '₂', '₃', '₄', '½', '¼'].map(s => (
                    <button key={s} onClick={() => handleInsertSymbol(s)} className="w-10 h-10 border rounded hover:bg-blue-50 text-lg">{s}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Teacher Dashboard</h1>
        <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.location.href = '/PastPaperBank?auth=true'}>
              Past Paper Bank
            </Button>
            <Button variant="outline" onClick={() => window.location.href = '/ChemistryBattle'}>
            Back to Game
            </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border p-1">
              <TabsTrigger value="dashboard" className="flex items-center gap-2"><LayoutDashboard className="w-4 h-4"/> Overview</TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2"><Users className="w-4 h-4"/> Users</TabsTrigger>
              <TabsTrigger value="classes" className="flex items-center gap-2"><Users className="w-4 h-4"/> Classes</TabsTrigger>
              <TabsTrigger value="topicaccess" className="flex items-center gap-2"><Database className="w-4 h-4"/> Topic Access</TabsTrigger>
              <TabsTrigger value="questions" className="flex items-center gap-2"><Database className="w-4 h-4"/> Question Bank</TabsTrigger>
              <TabsTrigger value="challenges" className="flex items-center gap-2"><Trophy className="w-4 h-4"/> Challenge Sets</TabsTrigger>
              <TabsTrigger value="admin" className="flex items-center gap-2"><Settings className="w-4 h-4"/> Admin Control</TabsTrigger>
              <TabsTrigger value="updatelog" className="flex items-center gap-2"><FileText className="w-4 h-4"/> Update Log</TabsTrigger>
              <TabsTrigger value="pushmessage" className="flex items-center gap-2"><Bell className="w-4 h-4"/> Push Message</TabsTrigger>
              <TabsTrigger value="files" className="flex items-center gap-2"><FileText className="w-4 h-4"/> Files</TabsTrigger>
              </TabsList>

          <TabsContent value="dashboard">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
               <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    <Card>
                      <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">Total Attempts</CardTitle></CardHeader>
                      <CardContent><div className="text-2xl font-bold">{visibleResults.length}</div></CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">Avg Mistakes</CardTitle></CardHeader>
                      <CardContent><div className="text-2xl font-bold">{visibleResults.length > 0 ? (visibleResults.reduce((acc, curr) => acc + (curr.mistakeCount || 0), 0) / visibleResults.length).toFixed(1) : 0}</div></CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">Win Rate</CardTitle></CardHeader>
                      <CardContent><div className="text-2xl font-bold text-green-600">{visibleResults.length > 0 ? ((visibleResults.filter(r => r.outcome === 'Win').length / visibleResults.length) * 100).toFixed(0) : 0}%</div></CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                        <CardTitle>Student Progress</CardTitle>
                        <div className="flex gap-2">
                            <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-400" />
                            <Input placeholder="Search..." className="pl-8 w-[250px]" value={searchTerm} onChange={(e) => setSearch(e.target.value)} />
                            </div>
                            <Button variant="outline" size="icon" onClick={() => refetch()}><RefreshCcw className="h-4 w-4" /></Button>
                            <Button variant="outline" onClick={exportCSV}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
                            {selectedResults.length > 0 && (
                                <Button 
                                    variant="destructive" 
                                    onClick={() => {
                                        if(confirm(`Delete ${selectedResults.length} selected record(s)?`)) {
                                            deleteResultMutation.mutate(selectedResults);
                                        }
                                    }}
                                    disabled={deleteResultMutation.isPending}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" /> 
                                    {deleteResultMutation.isPending ? 'Deleting...' : `Delete (${selectedResults.length})`}
                                </Button>
                            )}
                        </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border max-h-[400px] overflow-y-auto">
                        <Table>
                            <TableHeader>
                            <TableRow>
                                <TableHead className="w-[40px]">
                                    <input 
                                        type="checkbox"
                                        checked={filteredResults.length > 0 && selectedResults.length === filteredResults.length}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedResults(filteredResults.map(r => r.id));
                                            } else {
                                                setSelectedResults([]);
                                            }
                                        }}
                                        className="w-4 h-4"
                                    />
                                </TableHead>
                                <TableHead>Student</TableHead>
                                <TableHead>Unit</TableHead>
                                <TableHead>Result</TableHead>
                                <TableHead>Mistakes</TableHead>
                                <TableHead>Time</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="w-[50px]">View</TableHead>
                            </TableRow>
                            </TableHeader>
                            <TableBody>
                            {filteredResults.length === 0 ? (
                                <TableRow><TableCell colSpan={7} className="text-center h-24 text-slate-500">No results found</TableCell></TableRow>
                            ) : (
                                filteredResults.map((r) => (
                                <TableRow key={r.id} className={selectedResults.includes(r.id) ? 'bg-red-50' : ''}>
                                    <TableCell>
                                        <input 
                                            type="checkbox"
                                            checked={selectedResults.includes(r.id)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedResults([...selectedResults, r.id]);
                                                } else {
                                                    setSelectedResults(selectedResults.filter(id => id !== r.id));
                                                }
                                            }}
                                            className="w-4 h-4"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium"><div>{r.playerName}</div><div className="text-xs text-slate-400">{r.playerEmail}</div></TableCell>
                                    <TableCell>{r.unitChosen}</TableCell>
                                    <TableCell><span className={`px-2 py-1 rounded-full text-xs font-bold ${r.outcome === 'Win' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{r.outcome === 'Win' ? 'Win' : 'Loss'}</span></TableCell>
                                    <TableCell>{r.mistakeCount}</TableCell>
                                    <TableCell className="text-slate-600 font-mono text-xs">{r.timeUsed || '-'}</TableCell>
                                    <TableCell className="text-slate-500">{r.created_date ? format(new Date(new Date(r.created_date).getTime() + 8 * 60 * 60 * 1000), 'dd/MM HH:mm') : '-'}</TableCell>
                                    <TableCell>
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            className={`h-8 w-8 ${r.questionLog && r.questionLog.length > 0 ? 'text-blue-500 hover:bg-blue-50' : 'text-slate-300'}`}
                                            onClick={() => setViewingResult(r)}
                                            title={!r.questionLog || r.questionLog.length === 0 ? "No detailed log available (older records)" : "View attempt details"}
                                        >
                                            <Eye className="w-4 h-4" />
                                        </Button>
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
                <div className="lg:col-span-1 h-[600px]"><Leaderboard /></div>
            </div>
          </TabsContent>

          <TabsContent value="users">
            {/* User Profile Dialog */}
            {viewingUserProfile && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
                  <div className="flex justify-between items-center p-4 border-b bg-slate-50">
                    <div>
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        <User className="w-5 h-5" /> User Profile
                      </h3>
                      <p className="text-sm text-slate-500">{viewingUserProfile.userEmail}</p>
                    </div>
                    <button onClick={() => setViewingUserProfile(null)}>
                      <X className="w-5 h-5 text-slate-500 hover:text-slate-700" />
                    </button>
                  </div>
                  <div className="p-6 overflow-y-auto flex-1">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-slate-50 rounded-lg p-4">
                        <div className="text-xs text-slate-500 font-bold uppercase mb-1">Real Name</div>
                        <div className="font-bold text-lg">{viewingUserProfile.realName || '-'}</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4">
                        <div className="text-xs text-slate-500 font-bold uppercase mb-1">Username</div>
                        <div className="font-bold text-lg">{viewingUserProfile.gameName || '-'}</div>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-4 gap-3 mb-6">
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
                        <div className="text-yellow-600 text-xs font-bold uppercase mb-1">Level</div>
                        <div className="font-black text-2xl text-yellow-700">{viewingUserProfile.level || 1}</div>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                        <div className="text-blue-600 text-xs font-bold uppercase mb-1">Total XP</div>
                        <div className="font-black text-2xl text-blue-700">{(() => {
                          let total = 0;
                          for (let l = 1; l < (viewingUserProfile.level || 1); l++) total += l * 100;
                          return total + (viewingUserProfile.xp || 0);
                        })()}</div>
                      </div>
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                        <div className="text-green-600 text-xs font-bold uppercase mb-1 flex items-center justify-center gap-1"><Coins className="w-3 h-3" /> Coins</div>
                        <div className="font-black text-2xl text-green-700">{viewingUserProfile.coins || 0}</div>
                      </div>
                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
                        <div className="text-orange-600 text-xs font-bold uppercase mb-1 flex items-center justify-center gap-1"><Flame className="w-3 h-3" /> Streak</div>
                        <div className="font-black text-2xl text-orange-700">{viewingUserProfile.currentStreak || 0}</div>
                      </div>
                    </div>

                    {/* Pokemon & Badges */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <div className="text-purple-600 text-xs font-bold uppercase mb-2 flex items-center gap-1"><Star className="w-3 h-3" /> Unlocked Pokemon</div>
                        <div className="font-bold text-lg text-purple-700">{(viewingUserProfile.unlockedAvatars || []).length} Pokemon</div>
                        <div className="text-xs text-purple-500 mt-1">
                          {(viewingUserProfile.unlockedAvatars || []).slice(0, 10).join(', ')}
                          {(viewingUserProfile.unlockedAvatars || []).length > 10 && '...'}
                        </div>
                      </div>
                      <div className="bg-rose-50 border border-rose-200 rounded-lg p-4">
                        <div className="text-rose-600 text-xs font-bold uppercase mb-2 flex items-center gap-1"><Trophy className="w-3 h-3" /> Badges</div>
                        <div className="font-bold text-lg text-rose-700">{(viewingUserProfile.badges || []).length} Badges</div>
                        <div className="text-xs text-rose-500 mt-1">
                          Best Streak: {viewingUserProfile.bestStreak || 0}
                        </div>
                      </div>
                    </div>

                    {/* Inventory */}
                    {viewingUserProfile.inventory && Object.keys(viewingUserProfile.inventory).length > 0 && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
                        <div className="text-slate-600 text-xs font-bold uppercase mb-2">Inventory</div>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(viewingUserProfile.inventory).map(([itemId, count]) => (
                            <span key={itemId} className="bg-white border border-slate-200 px-2 py-1 rounded text-sm">
                              {itemId}: <span className="font-bold">{count}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Registration & Activity */}
                    <div className="grid grid-cols-2 gap-4 text-sm text-slate-500">
                      <div>
                        <span className="font-bold">Registered:</span>{' '}
                        {viewingUserProfile.created_date ? format(new Date(viewingUserProfile.created_date), 'dd/MM/yyyy HH:mm:ss') : '-'}
                      </div>
                      <div>
                        <span className="font-bold">Last Active:</span>{' '}
                        {viewingUserProfile.lastActiveDate ? format(new Date(viewingUserProfile.lastActiveDate), 'dd/MM/yyyy HH:mm:ss') : '-'}
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border-t bg-slate-50 flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => {
                        setViewingUserProfile(null);
                        handleViewUserActivity(viewingUserProfile);
                      }}
                    >
                      <History className="w-4 h-4 mr-2" /> View Activity
                    </Button>
                    <Button onClick={() => setViewingUserProfile(null)} className="flex-1">Close</Button>
                  </div>
                </div>
              </div>
            )}

            {/* User Activity Dialog */}
            {viewingUserActivity && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
                  <div className="flex justify-between items-center p-4 border-b bg-slate-50">
                    <div>
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        <History className="w-5 h-5" /> Activity Log
                      </h3>
                      <p className="text-sm text-slate-500">
                        {viewingUserActivity.gameName || viewingUserActivity.realName || viewingUserActivity.userEmail} • {userActivityResults.length} battles
                      </p>
                    </div>
                    <button onClick={() => setViewingUserActivity(null)}>
                      <X className="w-5 h-5 text-slate-500 hover:text-slate-700" />
                    </button>
                  </div>
                  <div className="p-4 overflow-y-auto flex-1">
                    {loadingUserActivity ? (
                      <div className="text-center py-8 text-slate-500">Loading activity...</div>
                    ) : userActivityResults.length === 0 ? (
                      <div className="text-center py-8 text-slate-500">No battle history found.</div>
                    ) : (
                      <div className="space-y-4">
                        {userActivityResults.map((result, idx) => (
                          <div key={result.id || idx} className={`border rounded-lg overflow-hidden ${result.outcome === 'Win' ? 'border-green-200' : 'border-red-200'}`}>
                            <div className={`px-4 py-2 flex justify-between items-center ${result.outcome === 'Win' ? 'bg-green-50' : 'bg-red-50'}`}>
                              <div className="flex items-center gap-3">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${result.outcome === 'Win' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                                  {result.outcome}
                                </span>
                                <span className="font-medium">{result.unitChosen}</span>
                              </div>
                              <div className="text-sm text-slate-500">
                                {result.created_date ? format(new Date(result.created_date), 'dd/MM/yyyy HH:mm:ss') : '-'}
                              </div>
                            </div>
                            {result.questionLog && result.questionLog.length > 0 ? (
                              <div className="p-3 bg-white space-y-2 max-h-[300px] overflow-y-auto">
                                {result.questionLog.map((log, qIdx) => (
                                  <div key={qIdx} className={`flex items-start gap-2 p-2 rounded text-sm ${log.isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
                                    <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs ${log.isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                                      {log.isCorrect ? '✓' : '✗'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium truncate" dangerouslySetInnerHTML={{ __html: log.questionText }} />
                                      <div className="text-xs text-slate-500 mt-1">
                                        Selected: <span dangerouslySetInnerHTML={{ __html: log.options?.[log.selectedIndex] || '-' }} />
                                        {!log.isCorrect && (
                                          <span className="ml-2 text-green-600">
                                            Correct: <span dangerouslySetInnerHTML={{ __html: log.options?.[log.correctIndex] || '-' }} />
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-3 text-center text-slate-400 text-sm">No detailed log available</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="p-4 border-t bg-slate-50">
                    <Button onClick={() => setViewingUserActivity(null)} className="w-full">Close</Button>
                  </div>
                </div>
              </div>
            )}

            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Registered Users ({users.length})</CardTitle>
                  <Button variant="outline" size="icon" onClick={() => refetchUsers()}>
                    <RefreshCcw className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border max-h-[600px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40px]">Status</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Real Name</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Level</TableHead>
                        <TableHead>Coins</TableHead>
                        <TableHead>Registered</TableHead>
                        <TableHead>Last Login</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center h-24 text-slate-500">
                            No users registered yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        users.filter((u, index, self) => 
                          u.userEmail && 
                          index === self.findIndex(t => t.userEmail === u.userEmail)
                        ).map((u) => (
                          <TableRow key={u.id}>
                            <TableCell>
                              {(() => {
                                // Check if user was active in the last 2 minutes
                                const lastActive = u.lastActiveDate ? new Date(u.lastActiveDate) : null;
                                const now = new Date();
                                const isActive = lastActive && (now - lastActive) < 2 * 60 * 1000; // 2 minutes
                                return (
                                  <div className="flex items-center justify-center" title={isActive ? 'Active now' : `Last seen: ${lastActive ? format(lastActive, 'dd/MM HH:mm') : 'Never'}`}>
                                    <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-green-500 animate-pulse' : 'bg-red-400'}`} />
                                  </div>
                                );
                              })()}
                            </TableCell>
                            <TableCell className="font-medium">
                              <button 
                                onClick={() => setViewingUserProfile(u)}
                                className="text-blue-600 hover:text-blue-800 hover:underline"
                              >
                                {u.userEmail}
                              </button>
                            </TableCell>
                            <TableCell>{u.realName && u.realName.trim() ? u.realName : <span className="text-slate-400 italic">—</span>}</TableCell>
                            <TableCell>
                              <button 
                                onClick={() => handleViewUserActivity(u)}
                                className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
                              >
                                {u.gameName && u.gameName.trim() ? u.gameName : <span className="text-slate-400 italic">—</span>}
                              </button>
                            </TableCell>
                            <TableCell>
                              <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded text-xs font-bold">
                                Lv.{u.level || 1}
                              </span>
                            </TableCell>
                            <TableCell>{u.coins || 0}</TableCell>
                            <TableCell className="text-slate-500">
                              {u.created_date ? format(new Date(u.created_date), 'dd/MM/yyyy') : '-'}
                            </TableCell>
                            <TableCell className="text-slate-500">
                              {u.lastActiveDate ? format(new Date(u.lastActiveDate), 'dd/MM HH:mm:ss') : '-'}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-blue-500 hover:bg-blue-50 h-8 w-8"
                                  onClick={() => handleViewUserActivity(u)}
                                  title="View Activity"
                                >
                                  <History className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-red-500 hover:bg-red-50 h-8 w-8"
                                  onClick={() => {
                                    if (confirm(`Delete user "${u.gameName || u.userEmail}"? This cannot be undone.`)) {
                                      deleteUserMutation.mutate(u.id);
                                    }
                                  }}
                                  title="Delete User"
                                >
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
          </TabsContent>

          <TabsContent value="questions">
              <div className="space-y-4">
                  {/* Add Question & New Topic Buttons */}
                  <div className="flex gap-2 mb-2">
                      <Button 
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => {
                              setEditingQuestion(null);
                              setFormKey(prev => prev + 1);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                      >
                          <Plus className="w-4 h-4 mr-1" /> Add Question
                      </Button>
                      <Button 
                          variant="outline"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => setShowNewTopicDialog(true)}
                      >
                          <Plus className="w-4 h-4 mr-1" /> Create New Topic
                      </Button>
                  </div>
                  
                  {/* New Topic Dialog */}
                  {showNewTopicDialog && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                      <div className="bg-white rounded-lg p-6 w-96 shadow-xl">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="font-bold text-lg">Create New Topic</h3>
                          <button onClick={() => setShowNewTopicDialog(false)}>
                            <X className="w-5 h-5 text-slate-500" />
                          </button>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <Label>Topic Name</Label>
                            <Input
                              value={newTopicName}
                              onChange={(e) => setNewTopicName(e.target.value)}
                              placeholder="e.g., Extra Practice - Organic Chemistry"
                              onKeyDown={(e) => e.key === 'Enter' && handleCreateNewTopic()}
                            />
                            <p className="text-xs text-slate-500 mt-1">
                              Tip: Use format "Topic X - Name" or create custom categories
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              onClick={() => setShowNewTopicDialog(false)}
                              className="flex-1"
                            >
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleCreateNewTopic}
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              Create Topic
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Unit Filter Tabs */}
                  <div className="flex flex-wrap gap-2 bg-white p-3 rounded-lg border">
                      <Button 
                          size="sm" 
                          variant={selectedUnit === "all" ? "default" : "outline"}
                          onClick={() => setSelectedUnit("all")}
                          className="text-xs"
                      >
                          All ({questions.length})
                      </Button>
                      {DEFAULT_UNITS.map(u => {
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
                      {customTopics.length > 0 && (
                        <>
                          <div className="w-full border-t my-1"></div>
                          <div className="w-full text-[10px] text-slate-500 font-bold uppercase px-2">Custom Topics</div>
                          {customTopics.map(u => {
                              const count = questions.filter(q => q.unit === u).length;
                              return (
                                  <div key={u} className="flex items-center gap-1">
                                      <Button 
                                          size="sm" 
                                          variant={selectedUnit === u ? "default" : "outline"}
                                          onClick={() => setSelectedUnit(u)}
                                          className="text-xs bg-green-50 hover:bg-green-100 border-green-300"
                                      >
                                          {u.length > 20 ? u.substring(0, 20) + '...' : u} ({count})
                                      </Button>
                                      <Button
                                          size="sm"
                                          variant="ghost"
                                          className="h-7 w-7 p-0 text-red-500 hover:bg-red-50"
                                          onClick={() => {
                                              if (confirm(`Delete topic "${u}"?\n\nNote: Questions will NOT be deleted, only the topic category will be removed.`)) {
                                                  setCustomTopics(prev => {
                                                      const updated = prev.filter(t => t !== u);
                                                      localStorage.setItem('teacher_custom_topics', JSON.stringify(updated));
                                                      return updated;
                                                  });
                                                  if (selectedUnit === u) setSelectedUnit("all");
                                              }
                                          }}
                                          title="Delete topic"
                                      >
                                          <X className="w-3 h-3" />
                                      </Button>
                                  </div>
                              );
                          })}
                        </>
                      )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Create/Edit Question Form */}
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
                                                  className="bg-white [&_.ql-editor]{min-h-[40px] py-1}"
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
                          <div className="flex justify-between items-center">
                              <CardTitle>
                                  {selectedUnit === "all" ? "All Questions" : selectedUnit} ({filteredQuestions.length})
                              </CardTitle>
                          </div>
                      </CardHeader>
                      <CardContent>
                          <div className="rounded-md border max-h-[800px] overflow-y-auto">
                              <Table>
                                  <TableHeader>
                                      <TableRow>
                                          <TableHead className="w-[300px]">Question</TableHead>
                                          <TableHead>Unit</TableHead>
                                          <TableHead>Diff</TableHead>
                                          <TableHead className="w-[80px]">Action</TableHead>
                                      </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                      {filteredQuestions.length === 0 ? (
                                          <TableRow><TableCell colSpan={4} className="text-center py-8 text-slate-500">No questions in this category.</TableCell></TableRow>
                                      ) : (
                                          filteredQuestions.map((q) => (
                                                <TableRow key={q.id}>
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
              </TabsContent>

              <TabsContent value="challenges">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Create Set Form */}
                  <Card className="lg:col-span-1 h-fit">
                      <CardHeader><CardTitle>Create Challenge Set</CardTitle></CardHeader>
                      <CardContent className="space-y-4">
                          <div>
                              <Label>Title</Label>
                              <Input value={newSet.title} onChange={e => setNewSet({...newSet, title: e.target.value})} placeholder="e.g. Mid-term Review" />
                          </div>
                          <div>
                              <Label>Description</Label>
                              <Input value={newSet.description} onChange={e => setNewSet({...newSet, description: e.target.value})} placeholder="Brief description..." />
                          </div>
                          <div>
                              <Label>Difficulty</Label>
                              <Select value={newSet.difficulty} onValueChange={v => setNewSet({...newSet, difficulty: v})}>
                                  <SelectTrigger><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                      <SelectItem value="Easy">Easy</SelectItem>
                                      <SelectItem value="Medium">Medium</SelectItem>
                                      <SelectItem value="Hard">Hard</SelectItem>
                                  </SelectContent>
                              </Select>
                          </div>
                          <div className="border rounded p-2 max-h-[200px] overflow-y-auto">
                              <Label className="mb-2 block">Select Questions ({newSet.questionIds.length})</Label>
                              {questions.map(q => (
                                  <div key={q.id} className="flex items-center gap-2 py-1 border-b last:border-0">
                                      <input 
                                          type="checkbox" 
                                          checked={newSet.questionIds.includes(q.id)}
                                          onChange={() => toggleQuestionInSet(q.id)}
                                          className="w-4 h-4"
                                      />
                                      <div className="text-xs truncate flex-1" dangerouslySetInnerHTML={{__html: q.question}} />
                                  </div>
                              ))}
                          </div>
                          <div className="flex gap-2">
                              <Button variant="outline" className="flex-1" onClick={() => handleSaveSet('draft')}>
                                  Pause (Draft)
                              </Button>
                              <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleSaveSet('published')}>
                                  Publish
                              </Button>
                          </div>
                      </CardContent>
                  </Card>

                  {/* Existing Sets */}
                  <Card className="lg:col-span-2">
                      <CardHeader><CardTitle>Your Challenge Sets</CardTitle></CardHeader>
                      <CardContent>
                          <div className="space-y-4">
                              {challengeSets.map(set => (
                                  <div key={set.id} className="border p-4 rounded-lg flex justify-between items-center bg-white">
                                      <div>
                                          <div className="flex items-center gap-2">
                                              <h3 className="font-bold">{set.title}</h3>
                                              <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${set.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                  {set.status}
                                              </span>
                                          </div>
                                          <p className="text-sm text-slate-500">{set.description}</p>
                                          <div className="text-xs text-slate-400 mt-1">{set.questionIds?.length || 0} Questions • {set.difficulty}</div>
                                      </div>
                                      <div className="flex gap-2">
                                          {set.status === 'draft' && (
                                              <Button size="sm" onClick={() => updateSetMutation.mutate({id: set.id, data: { status: 'published' }})}>
                                                  Publish
                                              </Button>
                                          )}
                                          <Button size="sm" variant="ghost" className="text-red-500" onClick={() => {
                                               if(confirm("Delete this set?")) deleteSetMutation.mutate(set.id);
                                          }}>
                                              <Trash2 className="w-4 h-4" />
                                          </Button>
                                      </div>
                                  </div>
                              ))}
                              {challengeSets.length === 0 && <div className="text-center text-slate-400 py-8">No challenge sets created yet.</div>}
                          </div>
                      </CardContent>
                  </Card>
              </div>
              </TabsContent>

              <TabsContent value="admin">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" /> Admin Control Panel
                      </CardTitle>
                      <Button variant="outline" size="icon" onClick={() => refetchUsers()}>
                        <RefreshCcw className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-slate-500">Edit player stats directly. Changes are saved individually per player.</p>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border max-h-[600px] overflow-y-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Player</TableHead>
                            <TableHead className="w-[80px]">Level</TableHead>
                            <TableHead className="w-[100px]">XP (Lvl)</TableHead>
                            <TableHead className="w-[100px]">Coins</TableHead>
                            <TableHead className="w-[80px]">Streak</TableHead>
                            <TableHead className="w-[80px]">Best</TableHead>
                            <TableHead className="w-[80px]">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {users.filter((u, index, self) => 
                            u.userEmail && 
                            index === self.findIndex(t => t.userEmail === u.userEmail)
                          ).map((u) => {
                            const edits = editingUserData[u.id] || {};
                            const hasChanges = Object.keys(edits).length > 0;
                            return (
                              <TableRow key={u.id}>
                                <TableCell>
                                  <div className="font-medium">{u.gameName || u.realName || '-'}</div>
                                  <div className="text-xs text-slate-400">{u.userEmail}</div>
                                </TableCell>
                                <TableCell>
                                  <Input
                                    type="number"
                                    min="1"
                                    className="w-16 h-8 text-center"
                                    value={edits.level !== undefined ? edits.level : u.level || 1}
                                    onChange={(e) => handleEditField(u.id, 'level', e.target.value)}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Input
                                    type="number"
                                    min="0"
                                    className="w-20 h-8 text-center"
                                    value={edits.xp !== undefined ? edits.xp : u.xp || 0}
                                    onChange={(e) => handleEditField(u.id, 'xp', e.target.value)}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Input
                                    type="number"
                                    min="0"
                                    className="w-20 h-8 text-center"
                                    value={edits.coins !== undefined ? edits.coins : u.coins || 0}
                                    onChange={(e) => handleEditField(u.id, 'coins', e.target.value)}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Input
                                    type="number"
                                    min="0"
                                    className="w-16 h-8 text-center"
                                    value={edits.currentStreak !== undefined ? edits.currentStreak : u.currentStreak || 0}
                                    onChange={(e) => handleEditField(u.id, 'currentStreak', e.target.value)}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Input
                                    type="number"
                                    min="0"
                                    className="w-16 h-8 text-center"
                                    value={edits.bestStreak !== undefined ? edits.bestStreak : u.bestStreak || 0}
                                    onChange={(e) => handleEditField(u.id, 'bestStreak', e.target.value)}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Button
                                    size="sm"
                                    disabled={!hasChanges || savingUser === u.id}
                                    onClick={() => handleAdminSaveUser(u)}
                                    className={hasChanges ? 'bg-green-600 hover:bg-green-700' : ''}
                                  >
                                    {savingUser === u.id ? (
                                      <RefreshCcw className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <Save className="w-4 h-4" />
                                    )}
                                  </Button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="updatelog">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" /> Update Log Management
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button variant="outline" size="icon" onClick={() => refetchUpdateLogs()}>
                          <RefreshCcw className="h-4 w-4" />
                        </Button>
                        <Button 
                          onClick={() => {
                            setEditingUpdateLog(null);
                            setNewUpdateLog({ version: '', date: new Date().toISOString().split('T')[0].replace(/-/g, '/'), changes: [''] });
                            setShowUpdateLogDialog(true);
                          }}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Plus className="w-4 h-4 mr-1" /> Add Update
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500">Manage update logs that appear in the game's main menu.</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[600px] overflow-y-auto">
                      {updateLogs.length === 0 ? (
                        <div className="text-center py-8 text-slate-400">No update logs yet. Click "Add Update" to create one.</div>
                      ) : (
                        updateLogs.map((log) => (
                          <div key={log.id} className="border-2 border-slate-200 rounded-lg p-4 bg-white hover:border-slate-300 transition-colors">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-bold text-lg text-slate-800">{log.version}</span>
                                  {log.date && (
                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                      <Calendar className="w-3 h-3" /> {log.date}
                                    </span>
                                  )}
                                </div>
                                <ul className="list-disc list-inside text-sm text-slate-600 space-y-0.5">
                                  {(log.changes || []).map((change, idx) => (
                                    <li key={idx}>{change}</li>
                                  ))}
                                </ul>
                              </div>
                              <div className="flex gap-1 flex-shrink-0 ml-4">
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  className="text-blue-500 hover:bg-blue-50 h-8 w-8"
                                  onClick={() => {
                                    setEditingUpdateLog(log);
                                    setNewUpdateLog({
                                      version: log.version,
                                      date: log.date || '',
                                      changes: log.changes || ['']
                                    });
                                    setShowUpdateLogDialog(true);
                                  }}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  className="text-red-500 hover:bg-red-50 h-8 w-8"
                                  onClick={() => {
                                    if (confirm(`Delete update log ${log.version}?`)) {
                                      deleteUpdateLogMutation.mutate(log.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Update Log Dialog */}
                {showUpdateLogDialog && (
                  <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
                      <div className="flex justify-between items-center p-4 border-b bg-slate-50">
                        <h3 className="font-bold text-lg">
                          {editingUpdateLog ? 'Edit Update Log' : 'Add Update Log'}
                        </h3>
                        <button onClick={() => setShowUpdateLogDialog(false)}>
                          <X className="w-5 h-5 text-slate-500 hover:text-slate-700" />
                        </button>
                      </div>
                      <div className="p-4 overflow-y-auto flex-1 space-y-4">
                        <div>
                          <Label>Version</Label>
                          <Input
                            value={newUpdateLog.version}
                            onChange={(e) => setNewUpdateLog({ ...newUpdateLog, version: e.target.value })}
                            placeholder="e.g., V. 1.1.7"
                          />
                        </div>
                        <div>
                          <Label>Date</Label>
                          <Input
                            value={newUpdateLog.date}
                            onChange={(e) => setNewUpdateLog({ ...newUpdateLog, date: e.target.value })}
                            placeholder="e.g., 2025/12/03"
                          />
                        </div>
                        <div>
                          <Label>Changes</Label>
                          <div className="space-y-2">
                            {newUpdateLog.changes.map((change, idx) => (
                              <div key={idx} className="flex gap-2">
                                <Input
                                  value={change}
                                  onChange={(e) => {
                                    const newChanges = [...newUpdateLog.changes];
                                    newChanges[idx] = e.target.value;
                                    setNewUpdateLog({ ...newUpdateLog, changes: newChanges });
                                  }}
                                  placeholder={`Change ${idx + 1}`}
                                />
                                {newUpdateLog.changes.length > 1 && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-500 h-10 w-10 flex-shrink-0"
                                    onClick={() => {
                                      const newChanges = newUpdateLog.changes.filter((_, i) => i !== idx);
                                      setNewUpdateLog({ ...newUpdateLog, changes: newChanges });
                                    }}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            ))}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setNewUpdateLog({ ...newUpdateLog, changes: [...newUpdateLog.changes, ''] })}
                            >
                              <Plus className="w-4 h-4 mr-1" /> Add Change
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 border-t bg-slate-50 flex gap-2">
                        <Button variant="outline" onClick={() => setShowUpdateLogDialog(false)} className="flex-1">
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            const filteredChanges = newUpdateLog.changes.filter(c => c.trim() !== '');
                            if (!newUpdateLog.version || filteredChanges.length === 0) {
                              alert('Please fill in version and at least one change.');
                              return;
                            }
                            const data = {
                              version: newUpdateLog.version,
                              date: newUpdateLog.date,
                              changes: filteredChanges,
                              order: editingUpdateLog ? editingUpdateLog.order : Date.now()
                            };
                            if (editingUpdateLog) {
                              updateUpdateLogMutation.mutate({ id: editingUpdateLog.id, data });
                            } else {
                              createUpdateLogMutation.mutate(data);
                            }
                          }}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          disabled={createUpdateLogMutation.isPending || updateUpdateLogMutation.isPending}
                        >
                          {createUpdateLogMutation.isPending || updateUpdateLogMutation.isPending ? 'Saving...' : 'Save'}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="pushmessage">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Create Push Message */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Send className="w-5 h-5" /> Send Push Message
                      </CardTitle>
                      <p className="text-sm text-slate-500">Send a message to all players. Each player will see it once on their next login.</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label>Title</Label>
                        <Input
                          value={pushMessageTitle}
                          onChange={(e) => setPushMessageTitle(e.target.value)}
                          placeholder="e.g., Important Announcement"
                        />
                      </div>
                      <div>
                        <Label>Message Content (Point Form)</Label>
                        <div className="space-y-2">
                          {pushMessageContent.map((point, idx) => (
                            <div key={idx} className="flex gap-2">
                              <Input
                                value={point}
                                onChange={(e) => {
                                  const newContent = [...pushMessageContent];
                                  newContent[idx] = e.target.value;
                                  setPushMessageContent(newContent);
                                }}
                                placeholder={`Point ${idx + 1}`}
                              />
                              {pushMessageContent.length > 1 && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-500 h-10 w-10 flex-shrink-0"
                                  onClick={() => {
                                    const newContent = pushMessageContent.filter((_, i) => i !== idx);
                                    setPushMessageContent(newContent);
                                  }}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPushMessageContent([...pushMessageContent, ''])}
                          >
                            <Plus className="w-4 h-4 mr-1" /> Add Point
                          </Button>
                        </div>
                      </div>
                      <Button
                        onClick={() => {
                          const filteredContent = pushMessageContent.filter(c => c.trim() !== '');
                          if (!pushMessageTitle.trim() || filteredContent.length === 0) {
                            alert('Please fill in title and at least one point.');
                            return;
                          }
                          createPushMessageMutation.mutate({
                            title: pushMessageTitle.trim(),
                            content: '• ' + filteredContent.join('\n• '),
                            isActive: true,
                            sentAt: new Date().toISOString(),
                            seenBy: []
                          });
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        disabled={createPushMessageMutation.isPending}
                      >
                        <Send className="w-4 h-4 mr-2" />
                        {createPushMessageMutation.isPending ? 'Sending...' : 'Send Message'}
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Message History */}
                  <Card>
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="flex items-center gap-2">
                          <History className="w-5 h-5" /> Message History
                        </CardTitle>
                        <Button variant="outline" size="icon" onClick={() => refetchPushMessages()}>
                          <RefreshCcw className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-[500px] overflow-y-auto">
                        {pushMessages.length === 0 ? (
                          <div className="text-center py-8 text-slate-400">No messages sent yet.</div>
                        ) : (
                          pushMessages.map((msg) => (
                            <div key={msg.id} className={`border-2 rounded-lg p-4 ${msg.isActive ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-slate-50'}`}>
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-slate-800">{msg.title}</span>
                                    {msg.isActive ? (
                                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500 text-white font-bold">ACTIVE</span>
                                    ) : (
                                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-400 text-white font-bold">INACTIVE</span>
                                    )}
                                  </div>
                                  <p className="text-sm text-slate-600 whitespace-pre-wrap">{msg.content}</p>
                                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                                    <span>Sent: {msg.sentAt ? format(new Date(msg.sentAt), 'dd/MM/yyyy HH:mm:ss') : '-'}</span>
                                    <span>Seen by: {(msg.seenBy || []).length} players</span>
                                  </div>
                                </div>
                                <div className="flex gap-1 flex-shrink-0 ml-4">
                                  {msg.isActive && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-orange-500 hover:bg-orange-50"
                                      onClick={() => deactivatePushMessageMutation.mutate(msg.id)}
                                      title="Deactivate"
                                    >
                                      <XCircle className="w-4 h-4" />
                                    </Button>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-500 hover:bg-red-50 h-8 w-8"
                                    onClick={() => {
                                      if (confirm('Delete this message?')) {
                                        deletePushMessageMutation.mutate(msg.id);
                                      }
                                    }}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="classes">
                <ClassManagement />
              </TabsContent>

              <TabsContent value="topicaccess">
                <TopicAccessControl />
              </TabsContent>

              <TabsContent value="files">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Folder className="w-5 h-5" /> File Management
                        </CardTitle>
                        <p className="text-sm text-slate-500 mt-1">
                          Current Path: <span className="font-medium">{getFolderPath(currentFolder)}</span>
                        </p>
                      </div>
                      <div className="flex gap-2 items-center">
                        <Select value={fileSortBy} onValueChange={setFileSortBy}>
                          <SelectTrigger className="w-[150px] h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                            <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                            <SelectItem value="date-desc">Newest First</SelectItem>
                            <SelectItem value="date-asc">Oldest First</SelectItem>
                            <SelectItem value="type">By Type</SelectItem>
                          </SelectContent>
                        </Select>
                        {currentFolder && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setCurrentFolder(null)}
                          >
                            Back to Root
                          </Button>
                        )}
                        <Button variant="outline" size="icon" onClick={() => refetchFiles()}>
                          <RefreshCcw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Create Folder & Upload */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div className="border rounded-lg p-4 bg-blue-50">
                        <Label className="font-bold mb-2 block">Create New Folder</Label>
                        <div className="flex gap-2">
                          <Input
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            placeholder="Folder name..."
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                          />
                          <Button 
                            onClick={handleCreateFolder}
                            disabled={createFolderMutation.isPending}
                          >
                            <Plus className="w-4 h-4 mr-1" /> Create
                          </Button>
                        </div>
                      </div>

                      <div className="border rounded-lg p-4 bg-green-50">
                        <Label className="font-bold mb-2 block">Upload Document</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="file"
                            id="file-upload"
                            className="hidden"
                            onChange={handleFileUpload}
                            accept=".pdf,.txt,.doc,.docx"
                            multiple
                          />
                          <label
                            htmlFor="file-upload"
                            className="flex-1 cursor-pointer"
                          >
                            <div className="border-2 border-dashed border-green-300 rounded p-2 text-center hover:bg-green-100 transition-colors">
                              <Upload className="w-5 h-5 mx-auto mb-1 text-green-600" />
                              <span className="text-sm text-green-700">
                                {uploadingFile ? 'Uploading...' : 'Click to upload (multiple files supported)'}
                              </span>
                            </div>
                          </label>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Supports: PDF, TXT, DOC, DOCX (recommended: under 50MB per file)</p>
                      </div>
                    </div>

                    {/* Files & Folders List */}
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {folders.length === 0 && files.length === 0 ? (
                        <div className="text-center py-12 text-slate-400">
                          No files or folders yet. Create a folder or upload a document to get started.
                        </div>
                      ) : (
                        <>
                          {/* Folders */}
                          {folders.map((folder) => (
                            <div
                              key={folder.id}
                              className="border rounded-lg p-4 bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer flex justify-between items-center"
                              onClick={() => setCurrentFolder(folder.id)}
                            >
                              <div className="flex items-center gap-3">
                                <Folder className="w-8 h-8 text-blue-600" />
                                <div>
                                  <div className="font-bold text-slate-800">{folder.name}</div>
                                  <div className="text-xs text-slate-500">
                                    Created: {folder.created_date ? format(new Date(folder.created_date), 'dd/MM/yyyy HH:mm') : '-'}
                                  </div>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:bg-red-50"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm(`Delete folder "${folder.name}"?`)) {
                                    deleteFileMutation.mutate(folder.id);
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}

                          {/* Files */}
                          {files.map((file) => (
                            <div
                              key={file.id}
                              className="border rounded-lg p-4 bg-white hover:bg-slate-50 transition-colors flex justify-between items-center"
                            >
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <File className="w-8 h-8 text-slate-600 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <div className="font-bold text-slate-800 truncate">{file.name}</div>
                                  <div className="text-xs text-slate-500">
                                    Type: {file.fileType?.toUpperCase() || 'Unknown'} • 
                                    Created: {file.created_date ? format(new Date(file.created_date), 'dd/MM/yyyy HH:mm') : '-'}
                                  </div>
                                  {file.content && (
                                    <div className="text-xs text-slate-400 mt-1 line-clamp-2">
                                      {file.content.substring(0, 100)}...
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="flex gap-1 flex-shrink-0 ml-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-blue-500 hover:bg-blue-50"
                                  onClick={() => window.open(file.fileUrl, '_blank')}
                                  title="View File"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-500 hover:bg-red-50"
                                  onClick={() => {
                                    if (confirm(`Delete file "${file.name}"?`)) {
                                      deleteFileMutation.mutate(file.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              </Tabs>
              </div>
              );
              }