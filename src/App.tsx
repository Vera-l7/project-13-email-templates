import { useState, useEffect } from 'react';
import './App.css';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  variables: string[];
  createdAt: string;
}

const DEFAULT_TEMPLATES: EmailTemplate[] = [
  {
    id: '1',
    name: '欢迎邮件',
    subject: '欢迎加入 {{company}}！',
    body: '尊敬的 {{name}}，\n\n欢迎加入 {{company}}！我们很高兴您能加入我们。\n\n您的账户信息：\n- 用户名: {{username}}\n- 邮箱: {{email}}\n\n如有任何问题，请随时联系我们。\n\n祝好，\n{{company}} 团队',
    category: '入职',
    variables: ['name', 'company', 'username', 'email'],
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: '会议邀请',
    subject: '会议邀请: {{meetingTitle}}',
    body: '您好 {{name}}，\n\n邀请您参加以下会议：\n\n会议主题: {{meetingTitle}}\n时间: {{date}} {{time}}\n地点: {{location}}\n\n会议议程：\n{{agenda}}\n\n期待您的参与！',
    category: '会议',
    variables: ['name', 'meetingTitle', 'date', 'time', 'location', 'agenda'],
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: '项目更新',
    subject: '{{projectName}} - 项目进度更新',
    body: '各位同事，\n\n{{projectName}} 项目最新进展：\n\n当前进度: {{progress}}%\n完成时间: {{completionDate}}\n\n{{updates}}\n\n如有疑问请联系项目经理。\n\n谢谢！',
    category: '项目',
    variables: ['projectName', 'progress', 'completionDate', 'updates'],
    createdAt: new Date().toISOString(),
  },
];

const CATEGORIES = ['全部', '入职', '会议', '项目', '客户', '其他'];

function App() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    subject: '',
    body: '',
    category: '其他',
    variables: '',
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('emailTemplates');
    if (saved) {
      setTemplates(JSON.parse(saved));
    } else {
      setTemplates(DEFAULT_TEMPLATES);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('emailTemplates', JSON.stringify(templates));
  }, [templates]);

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         t.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === '全部' || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addTemplate = () => {
    if (!newTemplate.name.trim() || !newTemplate.subject.trim() || !newTemplate.body.trim()) return;

    const template: EmailTemplate = {
      id: Date.now().toString(),
      name: newTemplate.name.trim(),
      subject: newTemplate.subject.trim(),
      body: newTemplate.body.trim(),
      category: newTemplate.category,
      variables: newTemplate.variables.split(',').map(v => v.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
    };

    setTemplates([...templates, template]);
    setNewTemplate({ name: '', subject: '', body: '', category: '其他', variables: '' });
    setShowAddForm(false);
  };

  const deleteTemplate = (id: string) => {
    if (confirm('确定要删除这个模板吗？')) {
      setTemplates(templates.filter(t => t.id !== id));
      if (selectedTemplate?.id === id) {
        setSelectedTemplate(null);
      }
    }
  };

  const renderTemplate = (template: EmailTemplate, values: Record<string, string>) => {
    let subject = template.subject;
    let body = template.body;
    
    template.variables.forEach(variable => {
      const regex = new RegExp(`{{${variable}}}`, 'g');
      const value = values[variable] || `{{${variable}}}`;
      subject = subject.replace(regex, value);
      body = body.replace(regex, value);
    });
    
    return { subject, body };
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const openPreview = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    const initialValues: Record<string, string> = {};
    template.variables.forEach(v => initialValues[v] = '');
    setVariableValues(initialValues);
    setShowPreview(true);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>📧 邮件模板管理</h1>
        <p className="subtitle">管理和预览您的邮件模板</p>
      </header>

      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 搜索模板..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="category-filter">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={selectedCategory === cat ? 'active' : ''}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <button className="add-btn" onClick={() => setShowAddForm(true)}>
          + 新建模板
        </button>
      </div>

      <main className="templates-grid">
        {filteredTemplates.map(template => (
          <div key={template.id} className="template-card">
            <div className="template-header">
              <span className="category-badge">{template.category}</span>
              <button className="delete-btn" onClick={() => deleteTemplate(template.id)}>×</button>
            </div>
            <h3 className="template-name">{template.name}</h3>
            <p className="template-subject">{template.subject}</p>
            <div className="template-variables">
              {template.variables.map(v => (
                <span key={v} className="variable-tag">{`{{${v}}}`}</span>
              ))}
            </div>
            <div className="template-actions">
              <button className="preview-btn" onClick={() => openPreview(template)}>
                👁️ 预览
              </button>
              <button className="copy-btn" onClick={() => copyToClipboard(template.body)}>
                {copied ? '✓ 已复制' : '📋 复制正文'}
              </button>
            </div>
          </div>
        ))}
      </main>

      {/* Add Template Modal */}
      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>新建邮件模板</h3>
            <input
              type="text"
              placeholder="模板名称 *"
              value={newTemplate.name}
              onChange={e => setNewTemplate({ ...newTemplate, name: e.target.value })}
            />
            <input
              type="text"
              placeholder="邮件主题 * (可用 {{变量}})"
              value={newTemplate.subject}
              onChange={e => setNewTemplate({ ...newTemplate, subject: e.target.value })}
            />
            <textarea
              placeholder="邮件正文 * (可用 {{变量}})"
              value={newTemplate.body}
              onChange={e => setNewTemplate({ ...newTemplate, body: e.target.value })}
              rows={8}
            />
            <select
              value={newTemplate.category}
              onChange={e => setNewTemplate({ ...newTemplate, category: e.target.value })}
            >
              {CATEGORIES.filter(c => c !== '全部').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="变量名 (用逗号分隔，如: name, email, company)"
              value={newTemplate.variables}
              onChange={e => setNewTemplate({ ...newTemplate, variables: e.target.value })}
            />
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowAddForm(false)}>取消</button>
              <button className="confirm-btn" onClick={addTemplate}>创建</button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && selectedTemplate && (
        <div className="modal-overlay" onClick={() => setShowPreview(false)}>
          <div className="modal preview-modal" onClick={e => e.stopPropagation()}>
            <h3>预览: {selectedTemplate.name}</h3>
            
            <div className="variables-section">
              <h4>填写变量值:</h4>
              <div className="variables-grid">
                {selectedTemplate.variables.map(variable => (
                  <div key={variable} className="variable-input">
                    <label>{variable}:</label>
                    <input
                      type="text"
                      value={variableValues[variable] || ''}
                      onChange={e => setVariableValues({ ...variableValues, [variable]: e.target.value })}
                      placeholder={`输入${variable}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="preview-section">
              <h4>预览结果:</h4>
              <div className="preview-content">
                <div className="preview-subject">
                  <strong>主题:</strong> {renderTemplate(selectedTemplate, variableValues).subject}
                </div>
                <div className="preview-body">
                  <strong>正文:</strong>
                  <pre>{renderTemplate(selectedTemplate, variableValues).body}</pre>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowPreview(false)}>关闭</button>
              <button 
                className="confirm-btn" 
                onClick={() => copyToClipboard(renderTemplate(selectedTemplate, variableValues).body)}
              >
                {copied ? '✓ 已复制' : '📋 复制正文'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
