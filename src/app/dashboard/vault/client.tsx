'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Pagination,
} from '@/components/ui/table'
import { createVaultItem, updateVaultItem, deleteVaultItem } from '@/app/actions/vault'
import { useToast } from '@/components/ui/toast'
import { Plus, Search, Eye, EyeOff, Pencil, Trash2, ExternalLink, Copy, Check, KeyRound, RefreshCw, Sparkles } from 'lucide-react'

interface VaultItem {
  id: string
  title: string
  username: string | null
  password: string
  url: string | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

interface VaultClientProps {
  initialItems: VaultItem[]
}

// Password Generator Function
function generatePassword(length: number = 16, options: { uppercase?: boolean; lowercase?: boolean; numbers?: boolean; symbols?: boolean } = {}) {
  const { uppercase = true, lowercase = true, numbers = true, symbols = true } = options
  let chars = ''
  if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  if (lowercase) chars += 'abcdefghijklmnopqrstuvwxyz'
  if (numbers) chars += '0123456789'
  if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?'
  
  if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz'
  
  let password = ''
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

export function VaultClient({ initialItems }: VaultClientProps) {
  const { addToast } = useToast()
  const [items, setItems] = useState<VaultItem[]>(initialItems)
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({})
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const itemsPerPage = 10

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isGenerateOpen, setIsGenerateOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<VaultItem | null>(null)
  const [loading, setLoading] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    username: '',
    password: '',
    url: '',
    notes: '',
  })

  // Password Generator State
  const [generatorOptions, setGeneratorOptions] = useState({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  })
  const [generatedPassword, setGeneratedPassword] = useState('')

  // Filtered and paginated items
  const filteredItems = useMemo(() => {
    return items.filter(item =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.username?.toLowerCase().includes(search.toLowerCase()) ||
      item.url?.toLowerCase().includes(search.toLowerCase())
    )
  }, [items, search])

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Handlers
  const handleCreate = async () => {
    setLoading(true)
    const result = await createVaultItem(formData)
    if (result.success && result.data) {
      // Use the real item data from server (with real ID)
      setItems(prev => [result.data, ...prev])
      setIsCreateOpen(false)
      resetForm()
      addToast('success', 'Password Added', 'Your password has been securely saved.')
    } else {
      addToast('error', 'Error', result.message)
    }
    setLoading(false)
  }

  const handleUpdate = async () => {
    if (!selectedItem) return
    setLoading(true)
    
    // Build update data
    const updateData = { 
      id: selectedItem.id,
      title: formData.title,
      username: formData.username,
      password: formData.password,
      url: formData.url,
      notes: formData.notes,
    }
    
    const result = await updateVaultItem(updateData)
    if (result.success && result.data) {
      // Use the real item data from server
      setItems(prev => prev.map(item => 
        item.id === selectedItem.id ? result.data : item
      ))
      setIsEditOpen(false)
      resetForm()
      addToast('success', 'Password Updated', 'Changes have been saved.')
    } else {
      addToast('error', 'Error', result.message)
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!selectedItem) return
    setLoading(true)
    const result = await deleteVaultItem(selectedItem.id)
    if (result.success) {
      // Remove item from local state immediately
      setItems(prev => prev.filter(i => i.id !== selectedItem.id))
      setIsDeleteOpen(false)
      setSelectedItem(null)
      addToast('success', 'Password Deleted', 'The password has been removed.')
    } else {
      addToast('error', 'Error', result.message || 'Failed to delete')
    }
    setLoading(false)
  }

  const handleGeneratePassword = () => {
    const pwd = generatePassword(generatorOptions.length, generatorOptions)
    setGeneratedPassword(pwd)
  }

  const handleUseGeneratedPassword = () => {
    setFormData(prev => ({ ...prev, password: generatedPassword }))
    setIsGenerateOpen(false)
    addToast('info', 'Password Copied', 'Generated password has been set.')
  }

  const resetForm = () => {
    setFormData({ title: '', username: '', password: '', url: '', notes: '' })
    setSelectedItem(null)
  }

  const openEdit = (item: VaultItem) => {
    setSelectedItem(item)
    setFormData({
      title: item.title,
      username: item.username || '',
      password: item.password,
      url: item.url || '',
      notes: item.notes || '',
    })
    setIsEditOpen(true)
  }

  const openDetail = (item: VaultItem) => {
    setSelectedItem(item)
    setIsDetailOpen(true)
  }

  const openDelete = (item: VaultItem) => {
    setSelectedItem(item)
    setIsDeleteOpen(true)
  }

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    addToast('success', 'Copied!', 'Password copied to clipboard.')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const togglePassword = (id: string) => {
    setShowPassword(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <>
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Vault</h1>
          <p className="text-muted-foreground">Manage your passwords securely</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { setIsGenerateOpen(true); handleGeneratePassword() }} className="gap-2">
            <Sparkles className="h-4 w-4" />
            Generate Password
          </Button>
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Password
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search passwords..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1) }}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Username</TableHead>
              <TableHead>Password</TableHead>
              <TableHead>URL</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <div className="rounded-full bg-muted p-4">
                      <KeyRound className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">No passwords found</p>
                    <Button variant="outline" size="sm" onClick={() => setIsCreateOpen(true)}>
                      Add your first password
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedItems.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="text-muted-foreground">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </TableCell>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell>{item.username || '-'}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm">
                        {showPassword[item.id] ? item.password : '••••••••'}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => togglePassword(item.id)}
                        className="h-7 w-7 p-0"
                      >
                        {showPassword[item.id] ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(item.password, item.id)}
                        className="h-7 w-7 p-0"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3.5 w-3.5 text-green-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    {item.url ? (
                      <a
                        href={item.url.startsWith('http') ? item.url : `https://${item.url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {(() => {
                          try {
                            return new URL(item.url.startsWith('http') ? item.url : `https://${item.url}`).hostname
                          } catch {
                            return item.url
                          }
                        })()}
                      </a>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openDetail(item)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(item)}
                        className="h-8 w-8 p-0"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openDelete(item)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {filteredItems.length > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredItems.length}
            itemsPerPage={itemsPerPage}
          />
        )}
      </Card>

      {/* Create Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Password</DialogTitle>
            <DialogDescription>Add a new password to your vault</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Google Account"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="user@example.com"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password *</Label>
              <div className="flex gap-2">
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  size="icon"
                  onClick={() => { setIsGenerateOpen(true); handleGeneratePassword() }}
                >
                  <Sparkles className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                placeholder="https://example.com"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                placeholder="Additional notes..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsCreateOpen(false); resetForm() }}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={loading || !formData.title || !formData.password}>
              {loading ? 'Adding...' : 'Add Password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Password</DialogTitle>
            <DialogDescription>Update the password details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-title">Title *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-username">Username</Label>
              <Input
                id="edit-username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-password">Password *</Label>
              <div className="flex gap-2">
                <Input
                  id="edit-password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  size="icon"
                  onClick={() => { setIsGenerateOpen(true); handleGeneratePassword() }}
                >
                  <Sparkles className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-url">URL</Label>
              <Input
                id="edit-url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Input
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsEditOpen(false); resetForm() }}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={loading || !formData.title || !formData.password}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedItem?.title}</DialogTitle>
            <DialogDescription>Password details</DialogDescription>
          </DialogHeader>
          {selectedItem && (
            <div className="grid gap-4 py-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Username</p>
                <p className="text-foreground">{selectedItem.username || '-'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Password</p>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-foreground">
                    {showPassword['detail'] ? selectedItem.password : '••••••••'}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => togglePassword('detail')}
                    className="h-7 w-7 p-0"
                  >
                    {showPassword['detail'] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(selectedItem.password, 'detail')}
                    className="h-7 w-7 p-0"
                  >
                    {copiedId === 'detail' ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">URL</p>
                <p className="text-foreground">{selectedItem.url || '-'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                <p className="text-foreground">{selectedItem.notes || '-'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Created</p>
                <p className="text-foreground">{new Date(selectedItem.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
              Close
            </Button>
            <Button onClick={() => { setIsDetailOpen(false); if (selectedItem) openEdit(selectedItem) }}>
              Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Password</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{selectedItem?.title}&quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              {loading ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Password Generator Modal */}
      <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Generate Password</DialogTitle>
            <DialogDescription>Create a strong, unique password</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="rounded-xl bg-muted p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-lg break-all">{generatedPassword}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(generatedPassword, 'generator')}
                  className="shrink-0"
                >
                  {copiedId === 'generator' ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label>Length: {generatorOptions.length}</Label>
              <input
                type="range"
                min="8"
                max="32"
                value={generatorOptions.length}
                onChange={(e) => setGeneratorOptions(prev => ({ ...prev, length: parseInt(e.target.value) }))}
                className="w-full"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={generatorOptions.uppercase}
                  onChange={(e) => setGeneratorOptions(prev => ({ ...prev, uppercase: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Uppercase (A-Z)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={generatorOptions.lowercase}
                  onChange={(e) => setGeneratorOptions(prev => ({ ...prev, lowercase: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Lowercase (a-z)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={generatorOptions.numbers}
                  onChange={(e) => setGeneratorOptions(prev => ({ ...prev, numbers: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Numbers (0-9)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={generatorOptions.symbols}
                  onChange={(e) => setGeneratorOptions(prev => ({ ...prev, symbols: e.target.checked }))}
                  className="rounded"
                />
                <span className="text-sm">Symbols (!@#$)</span>
              </label>
            </div>
            
            <Button variant="outline" onClick={handleGeneratePassword} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Regenerate
            </Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsGenerateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUseGeneratedPassword}>
              Use Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
