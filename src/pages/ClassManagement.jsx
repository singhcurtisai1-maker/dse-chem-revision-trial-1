import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Users, X } from 'lucide-react';

export default function ClassManagement() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassDescription, setNewClassDescription] = useState('');
  const queryClient = useQueryClient();

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list('sortOrder', 100),
    initialData: []
  });

  const { data: users = [] } = useQuery({
    queryKey: ['userPokemon'],
    queryFn: () => base44.entities.UserPokemon.list('-created_date', 500),
    initialData: []
  });

  const createClassMutation = useMutation({
    mutationFn: (data) => base44.entities.Class.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      setNewClassName('');
      setNewClassDescription('');
      setShowCreateDialog(false);
    }
  });

  const deleteClassMutation = useMutation({
    mutationFn: (id) => base44.entities.Class.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
    }
  });

  const updateClassMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Class.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
    }
  });

  const handleCreateClass = () => {
    if (!newClassName.trim()) {
      alert('Please enter a class name');
      return;
    }
    // Get the highest sortOrder and add 1
    const maxOrder = classes.reduce((max, c) => Math.max(max, c.sortOrder || 999), 0);
    createClassMutation.mutate({
      name: newClassName.trim(),
      description: newClassDescription.trim(),
      students: [],
      sortOrder: maxOrder + 1
    });
  };

  const handleAssignStudent = (studentEmail, classId) => {
    const targetClass = classes.find(c => c.id === classId);
    if (!targetClass) return;

    // Remove student from all other classes
    classes.forEach(c => {
      if (c.students && c.students.includes(studentEmail)) {
        updateClassMutation.mutate({
          id: c.id,
          data: { students: c.students.filter(s => s !== studentEmail) }
        });
      }
    });

    // Add to new class
    const updatedStudents = [...(targetClass.students || []), studentEmail];
    updateClassMutation.mutate({
      id: classId,
      data: { students: updatedStudents }
    });
  };

  const handleRemoveStudent = (studentEmail, classId) => {
    const targetClass = classes.find(c => c.id === classId);
    if (!targetClass) return;

    updateClassMutation.mutate({
      id: classId,
      data: { students: (targetClass.students || []).filter(s => s !== studentEmail) }
    });
  };

  const getStudentClass = (email) => {
    return classes.find(c => c.students && c.students.includes(email));
  };

  // Deduplicate users
  const uniqueUsers = users.filter((u, index, self) => 
    u.userEmail && 
    u.userEmail !== 'mkc@bwlss.edu.hk' &&
    index === self.findIndex(t => t.userEmail === u.userEmail)
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6" /> Class Management
            </CardTitle>
            <Button onClick={() => setShowCreateDialog(true)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" /> Create Class
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Classes Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {classes.map(cls => (
              <Card key={cls.id} className="border-2">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-lg">{cls.name}</div>
                      {cls.description && <div className="text-xs text-slate-500">{cls.description}</div>}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:bg-red-50"
                      onClick={() => {
                        if (confirm(`Delete class "${cls.name}"?`)) {
                          deleteClassMutation.mutate(cls.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-slate-600">
                    {(cls.students || []).length} students
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Student Assignment Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Real Name</TableHead>
                  <TableHead>Current Class</TableHead>
                  <TableHead>Assign to Class</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {uniqueUsers.map(user => {
                  const currentClass = getStudentClass(user.userEmail);
                  return (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.userEmail}</TableCell>
                      <TableCell>{user.realName || '-'}</TableCell>
                      <TableCell>
                        {currentClass ? (
                          <div className="flex items-center gap-2">
                            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">
                              {currentClass.name}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-red-500"
                              onClick={() => handleRemoveStudent(user.userEmail, currentClass.id)}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">Not assigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Select onValueChange={(classId) => handleAssignStudent(user.userEmail, classId)}>
                          <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Select class..." />
                          </SelectTrigger>
                          <SelectContent>
                            {classes.map(cls => (
                              <SelectItem key={cls.id} value={cls.id}>
                                {cls.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Class Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Class</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Class Name</Label>
              <Input
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="e.g., 6A Chemistry"
              />
            </div>
            <div>
              <Label>Description (Optional)</Label>
              <Input
                value={newClassDescription}
                onChange={(e) => setNewClassDescription(e.target.value)}
                placeholder="e.g., Advanced Chemistry Class"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleCreateClass} className="flex-1 bg-blue-600 hover:bg-blue-700">
              Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}