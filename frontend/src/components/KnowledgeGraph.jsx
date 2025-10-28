import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

/**
 * topics: array of topic objects, e.g.
 * [
 *   {
 *     topic: "Budget Planning",
 *     keywords: ["cost", "Q4", "review"],  // optional
 *     count: 4 // optional
 *   },
 *   ...
 * ]
 */
function KnowledgeGraph({ topics }) {
  const ref = useRef();

  useEffect(() => {
    if (!topics || topics.length === 0) return;

    // Node and link structure
    const nodes = topics.map((t, idx) => ({
      id: idx,
      label: t.topic,
      keywords: t.keywords,
      group: 1 + idx,
      count: t.count || 1
    }));

    // Simple linear links between consecutive topics (customize for your case)
    const links = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      links.push({ source: i, target: i + 1 });
    }

    // D3 setup
    const width = 600, height = 360;
    const svg = d3.select(ref.current)
      .attr("width", width)
      .attr("height", height)
      .style("background", "#F9FAFB");
    svg.selectAll("*").remove();

    // Simulation
    const simulation = d3.forceSimulation(nodes)
      .force("charge", d3.forceManyBody().strength(-200))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("link", d3.forceLink(links).distance(120).strength(1).id(d => d.id))
      .force("collide", d3.forceCollide().radius(44));

    // Draw links
    const link = svg.append("g")
      .attr("stroke", "#CCC")
      .attr("stroke-width", 2)
      .selectAll("line")
      .data(links)
      .join("line");

    // Draw nodes
    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(drag(simulation));

    node.append("circle")
      .attr("r", 32)
      .attr("fill", "#60A5FA")
      .attr("stroke", "#2563EB")
      .attr("stroke-width", 2);

    // Labels
    node.append("text")
      .text(d => d.label)
      .attr("fill", "#111827")
      .attr("font-size", 14)
      .attr("font-weight", 600)
      .attr("y", 6)
      .attr("text-anchor", "middle");

    node.append("title")
      .text(d => d.keywords ? `Keywords: ${d.keywords.join(", ")}` : "");

    simulation.on("tick", () => {
      link
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y);
      node
        .attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function drag(simulation) {
      function dragstarted(event) {
        if (!event.active) simulation.alphaTarget(0.2).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }
      function dragged(event) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }
      function dragended(event) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }
      return d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }
  }, [topics]);

  return (
    <div className="mt-8 py-6">
      <h2 className="text-xl font-bold mb-3 text-center">Knowledge Graph</h2>
      <svg ref={ref} />
      {(!topics || topics.length === 0) && (
        <div className="text-gray-500 text-center my-6">No topics available to visualize.</div>
      )}
      <p className="mt-4 text-sm text-gray-400 text-center">
        Each node is a meeting topic; edge connects sequence or related topics.
      </p>
    </div>
  );
}

export default KnowledgeGraph;
