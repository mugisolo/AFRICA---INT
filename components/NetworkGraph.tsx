import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { FinancialNode, FinancialLink } from '../types';

interface NetworkGraphProps {
  nodes: FinancialNode[];
  links: FinancialLink[];
  width: number;
  height: number;
}

const NetworkGraph: React.FC<NetworkGraphProps> = ({ nodes, links, width, height }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous render
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current);
    
    // Simulation setup with re-heating
    const simulation = d3.forceSimulation(nodes as d3.SimulationNodeDatum[])
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide(30));

    // Arrow marker defs
    svg.append("defs").selectAll("marker")
        .data(["end"])
        .enter().append("marker")
        .attr("id", "arrow")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 25)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", "#64748b");

    // Draw Links
    const link = svg.append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", (d) => Math.sqrt(d.value) * 0.5 + 1)
      .attr("stroke", (d) => {
          if (d.type === 'Crypto') return '#f59e0b';
          if (d.type === 'Asset Transfer') return '#ef4444'; 
          if (d.type === 'Cash') return '#10b981';
          return '#334155';
      })
      .attr("stroke-opacity", 0.6)
      .attr("stroke-dasharray", (d) => d.type === 'Crypto' ? "4,2" : "none") // Dashed for crypto
      .attr("marker-end", "url(#arrow)");

    // Draw Nodes
    const node = svg.append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", (d) => d.group === 1 ? 12 : d.group === 2 ? 8 : 18)
      .attr("fill", (d) => {
          if (d.type === 'Crypto') return '#f59e0b'; // Amber
          if (d.type === 'Shell') return '#ef4444'; // Red
          if (d.type === 'Bank') return '#3b82f6'; // Blue
          if (d.type === 'Property') return '#8b5cf6'; // Purple
          return '#10b981'; // Emerald
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .call(drag(simulation) as any)
      .style("cursor", "pointer");

    // Interactions
    node
        .on("mouseover", function(event, d: any) {
            // Fade everyone
            node.style("opacity", 0.1);
            link.style("opacity", 0.05);
            labels.style("opacity", 0.1);

            // Highlight current
            d3.select(this).style("opacity", 1).attr("stroke", "#ffff00").attr("stroke-width", 3);
            
            // Find neighbors
            const connectedNodeIds = new Set<string>();
            connectedNodeIds.add(d.id);
            
            link.each(function(l: any) {
                if (l.source.id === d.id || l.target.id === d.id) {
                    d3.select(this).style("opacity", 1).attr("stroke-width", 2);
                    connectedNodeIds.add(l.source.id);
                    connectedNodeIds.add(l.target.id);
                }
            });

            // Highlight neighbors
            node.filter((n: any) => connectedNodeIds.has(n.id))
                .style("opacity", 1);
            
            labels.filter((n: any) => connectedNodeIds.has(n.id))
                .style("opacity", 1);
        })
        .on("mouseout", function() {
            node.style("opacity", 1).attr("stroke", "#fff").attr("stroke-width", 1.5);
            link.style("opacity", 0.6).attr("stroke-width", (d: any) => Math.sqrt(d.value) * 0.5 + 1);
            labels.style("opacity", 1);
        });

    // Labels
    const labels = svg.append("g")
        .attr("class", "labels")
        .selectAll("text")
        .data(nodes)
        .enter()
        .append("text")
        .attr("dx", 15)
        .attr("dy", ".35em")
        .text((d) => d.label)
        .style("fill", "#94a3b8")
        .style("font-size", "10px")
        .style("font-family", "monospace")
        .style("pointer-events", "none")
        .style("text-shadow", "2px 2px 4px #000");

    // Simulation Tick
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y);
      
      labels
        .attr("x", (d: any) => d.x)
        .attr("y", (d: any) => d.y);
    });

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [nodes, links, width, height]);

  // Drag utility
  const drag = (simulation: d3.Simulation<d3.SimulationNodeDatum, undefined>) => {
    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return d3.drag()
      .on("start", dragstarted)
      .on("drag", dragged)
      .on("end", dragended);
  }

  return <svg ref={svgRef} width={width} height={height} className="cursor-crosshair bg-slate-900/50 rounded-lg border border-white/5" />;
};

export default NetworkGraph;