import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, Circle, Lock } from 'lucide-react';

const DEFAULT_TOPICS = [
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

export default function TopicAccessControl() {
  const queryClient = useQueryClient();
  
  // Load custom topics from localStorage
  const [customTopics, setCustomTopics] = React.useState(() => {
    try {
      const saved = localStorage.getItem('teacher_custom_topics');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  // Merge default and custom topics
  const TOPICS = React.useMemo(() => [...DEFAULT_TOPICS, ...customTopics], [customTopics]);
  
  // Sync with localStorage changes
  React.useEffect(() => {
    const handleStorageChange = () => {
      try {
        const saved = localStorage.getItem('teacher_custom_topics');
        setCustomTopics(saved ? JSON.parse(saved) : []);
      } catch {
        setCustomTopics([]);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list('sortOrder', 100),
    initialData: []
  });

  const { data: topicAccess = [] } = useQuery({
    queryKey: ['topicAccess'],
    queryFn: () => base44.entities.TopicAccess.list('-created_date', 500),
    initialData: []
  });

  const createAccessMutation = useMutation({
    mutationFn: (data) => base44.entities.TopicAccess.create(data),
    onMutate: async (newData) => {
      await queryClient.cancelQueries({ queryKey: ['topicAccess'] });
      const previousData = queryClient.getQueryData(['topicAccess']);
      queryClient.setQueryData(['topicAccess'], old => [...(old || []), { ...newData, id: 'temp-' + Date.now() }]);
      return { previousData };
    },
    onError: (err, newData, context) => {
      queryClient.setQueryData(['topicAccess'], context.previousData);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['topicAccess'] });
    }
  });

  const updateAccessMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TopicAccess.update(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['topicAccess'] });
      const previousData = queryClient.getQueryData(['topicAccess']);
      queryClient.setQueryData(['topicAccess'], old => 
        (old || []).map(item => item.id === id ? { ...item, ...data } : item)
      );
      return { previousData };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(['topicAccess'], context.previousData);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['topicAccess'] });
    }
  });

  const deleteAccessMutation = useMutation({
    mutationFn: (id) => base44.entities.TopicAccess.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['topicAccess'] });
      const previousData = queryClient.getQueryData(['topicAccess']);
      queryClient.setQueryData(['topicAccess'], old => (old || []).filter(item => item.id !== id));
      return { previousData };
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['topicAccess'], context.previousData);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['topicAccess'] });
    }
  });

  const getAccessRecord = (classId, topic) => {
    return topicAccess.find(a => a.classId === classId && a.topic === topic);
  };

  const isTopicEnabled = (classId, topic) => {
    const record = getAccessRecord(classId, topic);
    return record ? record.enabled : false;
  };

  const toggleTopicAccess = (classId, topic) => {
    const record = getAccessRecord(classId, topic);
    
    if (record) {
      // Toggle existing record
      updateAccessMutation.mutate({
        id: record.id,
        data: { enabled: !record.enabled }
      });
    } else {
      // Create new enabled record
      createAccessMutation.mutate({
        classId,
        topic,
        enabled: true
      });
    }
  };

  const enableAllForClass = (classId) => {
    TOPICS.forEach(topic => {
      const record = getAccessRecord(classId, topic);
      if (!record) {
        createAccessMutation.mutate({
          classId,
          topic,
          enabled: true
        });
      } else if (!record.enabled) {
        updateAccessMutation.mutate({
          id: record.id,
          data: { enabled: true }
        });
      }
    });
  };

  const disableAllForClass = (classId) => {
    TOPICS.forEach(topic => {
      const record = getAccessRecord(classId, topic);
      if (record && record.enabled) {
        updateAccessMutation.mutate({
          id: record.id,
          data: { enabled: false }
        });
      }
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-6 h-6" /> Topic Access Control
          </CardTitle>
          <p className="text-sm text-slate-500">
            Manage which topics each class can access in the game
          </p>
        </CardHeader>
        <CardContent>
          {classes.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              No classes created yet. Create classes first in the Class Management page.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px] bg-slate-50 sticky left-0 z-10">Topic</TableHead>
                    {classes.map(cls => (
                      <TableHead key={cls.id} className="text-center min-w-[120px]">
                        <div className="font-bold">{cls.name}</div>
                        <div className="flex gap-1 justify-center mt-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs h-6 px-2"
                            onClick={() => enableAllForClass(cls.id)}
                          >
                            All ✓
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs h-6 px-2"
                            onClick={() => disableAllForClass(cls.id)}
                          >
                            None
                          </Button>
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TOPICS.map((topic, index) => (
                    <TableRow key={topic}>
                      <TableCell className="font-medium bg-slate-50 sticky left-0 z-10">
                        {topic}
                      </TableCell>
                      {classes.map(cls => {
                        const enabled = isTopicEnabled(cls.id, topic);
                        return (
                          <TableCell key={cls.id} className="text-center">
                            <button
                              onClick={() => toggleTopicAccess(cls.id, topic)}
                              className={`p-2 rounded-lg transition-all ${
                                enabled 
                                  ? 'bg-green-100 hover:bg-green-200' 
                                  : 'bg-slate-100 hover:bg-slate-200'
                              }`}
                            >
                              {enabled ? (
                                <CheckCircle className="w-6 h-6 text-green-600" />
                              ) : (
                                <Circle className="w-6 h-6 text-slate-400" />
                              )}
                            </button>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}